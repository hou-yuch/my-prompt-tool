(function (global) {
  'use strict';

  // Assertions inspect the loaded application, including its browser layout.
  global.runAppSmokeTests = function () {
    const { test, assertEqual, assertDeepEqual } = global.TestHarness;

    function createFakeStorage(initialValues, failures) {
      const values = Object.assign({}, initialValues);
      const blocked = Object.assign({}, failures);
      return {
        getCalls: [],
        setCalls: [],
        removeCalls: [],
        getItem(key) {
          this.getCalls.push(key);
          if (blocked.getItem) throw new Error(blocked.getItem);
          return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null;
        },
        setItem(key, value) {
          this.setCalls.push({ key, value: String(value) });
          if (blocked.setItem) throw new Error(blocked.setItem);
          values[key] = String(value);
        },
        removeItem(key) {
          this.removeCalls.push(key);
          if (blocked.removeItem) throw new Error(blocked.removeItem);
          delete values[key];
        },
        value(key) {
          return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null;
        },
        lastJson() {
          const last = this.setCalls[this.setCalls.length - 1];
          return last ? JSON.parse(last.value) : null;
        }
      };
    }

    const realStorageValueBeforeSmoke = global.localStorage.getItem(global.PromptStorage.STORAGE_KEY);
    const suiteStorage = createFakeStorage();
    global.PromptApp.initialize({ storage: suiteStorage });

    function isAllowedLocalScriptSource(source) {
      if (!source || source.startsWith('//') || source.startsWith('/') ||
          /^[a-z][a-z0-9+.-]*:/i.test(source)) return false;
      const resolved = new URL(source, document.baseURI);
      const baseDirectory = new URL('.', document.baseURI);
      if (global.location.protocol === 'file:') {
        return resolved.protocol === 'file:' && resolved.pathname.startsWith(baseDirectory.pathname);
      }
      return (resolved.protocol === 'http:' || resolved.protocol === 'https:') &&
        resolved.origin === global.location.origin &&
        resolved.pathname.startsWith(baseDirectory.pathname);
    }

    function waitForConditionWithObserver(target, predicate, onRecords, timeoutMs) {
      return new Promise((resolve, reject) => {
        let settled = false;
        let timeoutId;
        const observer = new MutationObserver(records => {
          try {
            if (typeof onRecords === 'function') onRecords(records);
            if (predicate()) finish();
          } catch (error) {
            finish(error);
          }
        });
        function finish(error) {
          if (settled) return;
          settled = true;
          observer.disconnect();
          if (timeoutId) global.clearTimeout(timeoutId);
          if (error) reject(error);
          else resolve();
        }
        try {
          if (predicate()) {
            finish();
            return;
          }
          observer.observe(target, { childList: true, characterData: true, subtree: true });
          timeoutId = global.setTimeout(
            () => finish(new Error(`等待畫面更新逾時（${timeoutMs} ms）。`)),
            timeoutMs
          );
        } catch (error) {
          finish(error);
        }
      });
    }
    test('every label explicitly associates with its control', () => {
      const labels = [...document.querySelectorAll('label[for]')];
      assertEqual(labels.length, document.querySelectorAll('label').length);
      labels.forEach(label => assertEqual(label.control !== null, true));
    });
    test('every data-entry control has a unique ID and visible label text', () => {
      const controls = [...document.querySelectorAll('input, select, textarea')];
      controls.forEach(control => {
        assertEqual(Boolean(control.id), true);
        assertEqual(document.querySelectorAll(`[id="${control.id}"]`).length, 1);
        assertEqual([...control.labels].some(label => label.htmlFor === control.id && label.textContent.trim()), true);
      });
    });
    test('scripts are local classic scripts with no inline executable code', () => {
      document.querySelectorAll('script[src]').forEach(script =>
        assertEqual(isAllowedLocalScriptSource(script.getAttribute('src')), true));
      ['//evil.example/x.js', 'https://evil.example/x.js', 'javascript:alert(1)',
        'data:text/javascript,alert(1)', 'blob:https://example.test/id', '/root.js', '../outside.js']
        .forEach(source => assertEqual(isAllowedLocalScriptSource(source), false));
      assertEqual(document.querySelectorAll('script:not([src]), script[type="module"]').length, 0);
    });

    test('print stylesheet exposes the generated prompt without form controls', () => {
      const printRules = [...document.styleSheets].flatMap(sheet => [...sheet.cssRules])
        .filter(rule => rule.type === CSSRule.MEDIA_RULE && rule.conditionText === 'print')
        .map(rule => rule.cssText).join('\n');
      assertEqual(printRules.includes('.form-column'), true);
      assertEqual(printRules.includes('#promptPreview'), true);
      assertEqual(printRules.includes('max-height: none'), true);
    });
    test('no inline event handlers exist', () => {
      assertEqual(document.querySelectorAll('[onclick],[oninput],[onchange]').length, 0);
      assertEqual([...document.querySelectorAll('*')].some(element =>
        [...element.attributes].some(attribute => /^on/i.test(attribute.name))), false);
    });
    test('CSP restricts scripts and styles to local files', () => {
      const policy = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
      assertEqual(policy !== null, true);
      ["default-src 'self'", "script-src 'self'", "style-src 'self'", "img-src 'self' data:", "object-src 'none'", "base-uri 'none'", "form-action 'none'"].forEach(directive =>
        assertEqual(policy.content.split(';').map(item => item.trim()).includes(directive), true));
    });
    test('new project essentials and model are required with associated errors', () => {
      ['toolName', 'purpose', 'targetModel'].forEach(id => {
        const control = document.getElementById(id);
        assertEqual(Boolean(control && control.required), true);
        const error = document.getElementById(`${id}Error`);
        assertEqual(Boolean(error && error.classList.contains('field-error')), true);
        assertEqual(control.getAttribute('aria-describedby').split(' ').includes(error.id), true);
      });
    });
    test('features communicate at least one required entry and associate group errors', () => {
      const group = document.getElementById('featureList').closest('fieldset');
      const legend = group.querySelector('legend');
      assertEqual(legend.textContent.includes('必填'), true);
      assertEqual(legend.textContent.includes('至少填寫一項'), true);
      assertEqual(legend.getClientRects().length > 0, true);
      const descriptions = group.getAttribute('aria-describedby').split(' ');
      assertEqual(descriptions.includes('featuresRequirement'), true);
      assertEqual(document.getElementById('featuresRequirement').textContent.includes('至少填寫一項'), true);
      assertEqual(descriptions.includes('featuresError'), true);
      assertEqual(document.getElementById('featuresError').classList.contains('field-error'), true);
      assertEqual([...group.querySelectorAll('.feature-item')].some(input => input.required || input.getAttribute('aria-required') === 'true'), false);
    });
    test('controller anchors and both Traditional Chinese modes exist', () => {
      ['appForm', 'targetModel', 'modeNewProjectForm', 'modeDebugForm', 'featureList', 'promptPreview', 'statusRegion', 'saveLocally', 'jsonImport', 'btnExportJson', 'btnClearStorage', 'btnReset', 'btnCopy', 'btnDownload'].forEach(id =>
        assertEqual(document.getElementById(id) !== null, true));
      assertEqual(document.getElementById('appForm').tagName, 'FORM');
      assertEqual(document.getElementById('btnModeNew').textContent.includes('新專案模式'), true);
      assertEqual(document.getElementById('btnModeDebug').textContent.includes('除錯維護模式'), true);
    });
    test('model and dependency selectors match engine inputs', () => {
      assertDeepEqual([...document.querySelectorAll('#targetModel option')].map(option => option.value), ['generic', 'chatgpt', 'claude', 'gemini']);
      assertDeepEqual([...document.querySelectorAll('#runtimeThirdParty option')].map(option => option.value), ['none', 'allowed']);
      assertDeepEqual([...document.querySelectorAll('#packagingTool option')].map(option => option.value), ['ps2exe', 'none']);
      assertEqual(document.querySelector('#riskAssessment option').value, 'score100');
    });
    test('local save is opt-in and import accepts JSON', () => {
      const save = document.getElementById('saveLocally');
      assertEqual(Boolean(save), true);
      assertEqual(save.type, 'checkbox');
      assertEqual(save.checked, false);
      assertEqual(document.getElementById('jsonImport').type, 'file');
      assertEqual(document.getElementById('jsonImport').accept.includes('.json'), true);
    });
    test('buttons have accessible names and explicit non-submit types', () => {
      document.querySelectorAll('button').forEach(button => {
        assertEqual(Boolean((button.getAttribute('aria-label') || button.textContent).trim()), true);
        assertEqual(button.getAttribute('type'), 'button');
      });
    });
    test('status is a named polite live region', () => {
      assertEqual(document.querySelectorAll('[aria-live]').length > 0, true);
      const status = document.getElementById('statusRegion');
      assertEqual(status.getAttribute('aria-live'), 'polite');
      assertEqual(Boolean(status.getAttribute('aria-label')), true);
    });
    test('engine and storage globals load on the real page', () => {
      assertEqual(typeof global.PromptEngine, 'object');
      assertEqual(typeof global.PromptStorage, 'object');
      ['prompt-engine.js', 'storage.js', 'app.js'].forEach(src =>
        assertEqual(Boolean(document.querySelector(`script[src="${src}"][defer]`)), true));
    });
    test('preview scrolls and keyboard focus receives a visible outline', () => {
      const preview = document.getElementById('promptPreview');
      assertEqual(['auto', 'scroll'].includes(getComputedStyle(preview).overflowY), true);
      const control = document.getElementById('toolName');
      const previous = document.activeElement;
      control.focus({ preventScroll: true });
      assertEqual(document.activeElement, control);
      assertEqual(getComputedStyle(control).outlineStyle !== 'none', true);
      assertEqual(parseFloat(getComputedStyle(control).outlineWidth) >= 2, true);
      control.blur();
      if (previous && previous !== document.body) previous.focus({ preventScroll: true });
    });
    test('page has no horizontal overflow at the active viewport', () => {
      assertEqual(document.documentElement.scrollWidth <= document.documentElement.clientWidth, true);
    });
    test('controller exposes complete canonical defaults and renders the initial preview', () => {
      assertEqual(typeof global.PromptApp, 'object');
      ['collectDocument', 'applyDocument', 'resetCurrentMode', 'renderPrompt', 'showStatus',
        'copyPrompt', 'downloadPrompt', 'exportJson', 'importJsonText', 'initialize',
        'setPersistenceEnabled', 'restorePersistedProject', 'clearPersistedProject']
        .forEach(name => assertEqual(typeof global.PromptApp[name], 'function'));
      assertDeepEqual(Object.keys(global.PromptApp.DEFAULTS.new), [
        'toolName', 'toolEnName', 'toolType', 'targetUsers', 'environment', 'deployScale',
        'purpose', 'osEnv', 'psVersion', 'guiTech', 'adminPrivilege', 'runtimeThirdParty',
        'packagingTool', 'features', 'queryTargets', 'actionTypes', 'outputResults',
        'guiLayout', 'guiPresentation', 'exportFormats', 'riskAssessment',
        'mitreIntelligence', 'specialConstraints'
      ]);
      assertDeepEqual(Object.keys(global.PromptApp.DEFAULTS.debug), [
        'toolName', 'fileScope', 'psVersion', 'regression', 'errorDesc', 'expected',
        'actual', 'attempted', 'codeSnippet', 'fixScope', 'severity', 'acceptance'
      ]);
      assertEqual(global.PromptApp.DEFAULTS.new.features.length, 5);
      assertEqual(global.PromptApp.DEFAULTS.debug.acceptance.includes('回歸測試'), false);
      assertEqual(document.getElementById('promptPreview').textContent.includes('# Windows 工具新專案提示詞'), true);
    });
    test('mode switching enables only active controls and collects canonical debug fields', () => {
      document.getElementById('btnModeDebug').click();
      assertEqual(document.getElementById('modeNewProjectForm').classList.contains('hidden'), true);
      assertEqual([...document.querySelectorAll('#modeNewProjectForm input, #modeNewProjectForm select, #modeNewProjectForm textarea')].every(control => control.disabled), true);
      assertEqual(document.getElementById('modeDebugForm').classList.contains('hidden'), false);
      assertEqual(document.getElementById('modeDebugForm').disabled, false);
      assertEqual(document.getElementById('btnModeDebug').getAttribute('aria-pressed'), 'true');
      const collected = global.PromptApp.collectDocument();
      assertEqual(collected.mode, 'debug');
      assertEqual(Object.prototype.hasOwnProperty.call(collected.formData, 'errorDesc'), true);
      assertEqual(Object.prototype.hasOwnProperty.call(collected.formData, 'dbgErrorDesc'), false);
      document.getElementById('btnModeNew').click();
      assertEqual(document.getElementById('toolName').disabled, false);
      assertEqual(document.getElementById('modeDebugForm').disabled, true);
    });
    test('full reset restores every field in each active mode and cancellation preserves fields', () => {
      const mutatedNewProject = {
        mode: 'new', targetModel: 'gemini',
        formData: Object.assign({}, global.PromptApp.DEFAULTS.new, {
          toolName: 'Mutated', purpose: 'Changed', features: ['only one'], specialConstraints: 'Other'
        })
      };
      global.PromptApp.applyDocument(mutatedNewProject);
      const cancelled = global.PromptApp.resetCurrentMode({ confirmed: false });
      assertDeepEqual(cancelled, { reset: false, reason: 'cancelled' });
      assertEqual(global.PromptApp.collectDocument().formData.toolName, 'Mutated');
      global.PromptApp.resetCurrentMode({ confirmed: true });
      assertDeepEqual(global.PromptApp.collectDocument().formData, global.PromptApp.DEFAULTS.new);

      global.PromptApp.applyDocument({
        mode: 'debug', targetModel: 'claude',
        formData: Object.assign({}, global.PromptApp.DEFAULTS.debug, {
          toolName: 'Broken', errorDesc: 'Failure', codeSnippet: 'Write-Host changed'
        })
      });
      global.PromptApp.resetCurrentMode({ confirmed: true });
      assertDeepEqual(global.PromptApp.collectDocument().formData, global.PromptApp.DEFAULTS.debug);
      global.PromptApp.applyDocument({ mode: 'new', targetModel: 'generic', formData: global.PromptApp.DEFAULTS.new });

      let confirmations = 0;
      global.PromptApp.initialize({ confirm() { confirmations += 1; return false; } });
      assertDeepEqual(global.PromptApp.resetCurrentMode(), { reset: false, reason: 'clean' });
      assertEqual(confirmations, 0);
      document.getElementById('toolName').value = 'Dirty';
      assertDeepEqual(global.PromptApp.resetCurrentMode(), { reset: false, reason: 'cancelled' });
      assertEqual(confirmations, 1);
      assertEqual(document.getElementById('toolName').value, 'Dirty');
      global.PromptApp.initialize();
      global.PromptApp.applyDocument({ mode: 'new', targetModel: 'generic', formData: global.PromptApp.DEFAULTS.new });
    });
    test('invalid import is atomic and preserves the current document and preview', () => {
      global.PromptApp.applyDocument({
        mode: 'new', targetModel: 'chatgpt',
        formData: Object.assign({}, global.PromptApp.DEFAULTS.new, { toolName: 'Keep Me' })
      });
      const before = global.PromptApp.collectDocument();
      const previewBefore = document.getElementById('promptPreview').textContent;
      const result = global.PromptApp.importJsonText('{bad');
      assertEqual(result.ok, false);
      assertDeepEqual(global.PromptApp.collectDocument(), before);
      assertEqual(document.getElementById('promptPreview').textContent, previewBefore);
      global.PromptApp.applyDocument({ mode: 'new', targetModel: 'generic', formData: global.PromptApp.DEFAULTS.new });
    });
    test('valid import applies recognized state and refreshes the preview', () => {
      const result = global.PromptApp.importJsonText(JSON.stringify({
        schemaVersion: 1,
        targetModel: 'gemini',
        mode: 'debug',
        formData: { toolName: 'Imported Analyzer', errorDesc: 'Imported failure' }
      }));
      assertEqual(result.ok, true);
      assertEqual(global.PromptApp.collectDocument().formData.toolName, 'Imported Analyzer');
      assertEqual(document.getElementById('promptPreview').textContent.includes('# PowerShell／WinForms 除錯維護提示詞'), true);
      global.PromptApp.applyDocument({ mode: 'new', targetModel: 'generic', formData: global.PromptApp.DEFAULTS.new });
    });
    test('feature rows use safe DOM nodes and keep continuous numbering after edits', () => {
      global.PromptApp.applyDocument({
        mode: 'new', targetModel: 'generic',
        formData: Object.assign({}, global.PromptApp.DEFAULTS.new, { features: ['', '<b>real feature</b>', ''] })
      });
      document.querySelector('[data-action="remove-feature"]').click();
      document.getElementById('btnAddFeature').click();
      const rows = [...document.querySelectorAll('#featureList .feature-row')];
      assertDeepEqual(rows.map(row => row.querySelector('label').textContent), ['功能 1', '功能 2', '功能 3']);
      assertDeepEqual(rows.map(row => row.querySelector('input').id), ['feature-1', 'feature-2', 'feature-3']);
      assertEqual(document.querySelector('#featureList b'), null);
      assertEqual(rows[0].querySelector('input').value, '<b>real feature</b>');
      assertEqual(global.PromptApp.renderPrompt().ok, true);
      global.PromptApp.applyDocument({ mode: 'new', targetModel: 'generic', formData: global.PromptApp.DEFAULTS.new });
    });
    test('validation maps field errors and focuses only for explicit output actions', () => {
      global.PromptApp.applyDocument({
        mode: 'new', targetModel: 'generic',
        formData: Object.assign({}, global.PromptApp.DEFAULTS.new, { toolName: '', purpose: '', features: [] })
      });
      document.getElementById('btnModeNew').focus({ preventScroll: true });
      const passive = global.PromptApp.renderPrompt();
      assertEqual(passive.ok, false);
      assertEqual(document.activeElement.id, 'btnModeNew');
      assertEqual(document.getElementById('toolNameError').textContent, '請輸入工具名稱。');
      assertEqual(document.getElementById('toolName').getAttribute('aria-invalid'), 'true');

      let created = 0;
      global.PromptApp.initialize({
        url: { createObjectURL() { created += 1; return 'blob:test'; }, revokeObjectURL() {} }
      });
      const explicit = global.PromptApp.downloadPrompt();
      assertEqual(explicit.ok, false);
      assertEqual(global.PromptApp.exportJson().ok, false);
      assertEqual(document.activeElement.id, 'toolName');
      assertEqual(created, 0);
      global.PromptApp.initialize();
      global.PromptApp.applyDocument({ mode: 'new', targetModel: 'generic', formData: global.PromptApp.DEFAULTS.new });
    });
    test('downloads use required MIME types, safe names, temporary anchors, and URL cleanup', () => {
      const evidence = [];
      const fakeUrl = {
        createObjectURL(blob) { evidence.push({ type: blob.type }); return `blob:test-${evidence.length}`; },
        revokeObjectURL(url) { evidence.push({ revoked: url }); }
      };
      const downloads = [];
      const capture = event => {
        const link = event.target.closest && event.target.closest('a[download]');
        if (!link) return;
        event.preventDefault();
        downloads.push({ name: link.download, attached: document.body.contains(link) });
      };
      document.addEventListener('click', capture);
      global.PromptApp.initialize({ url: fakeUrl });
      global.PromptApp.applyDocument({
        mode: 'new', targetModel: 'generic',
        formData: Object.assign({}, global.PromptApp.DEFAULTS.new, { toolName: 'Bad<>:"/\\|?*Name' })
      });
      assertEqual(global.PromptApp.downloadPrompt().ok, true);
      assertEqual(global.PromptApp.exportJson().ok, true);
      document.removeEventListener('click', capture);
      assertDeepEqual(evidence.map(item => item.type).filter(Boolean), [
        'text/markdown;charset=utf-8', 'application/json;charset=utf-8'
      ]);
      assertEqual(downloads.length, 2);
      assertEqual(downloads.every(item => item.attached), true);
      assertEqual(downloads.some(item => /[<>:"/\\|?*]/.test(item.name)), false);
      assertEqual(document.querySelectorAll('body > a[download]').length, 0);
      assertDeepEqual(evidence.filter(item => item.revoked).map(item => item.revoked), ['blob:test-1', 'blob:test-3']);
      global.PromptApp.initialize();
      global.PromptApp.applyDocument({ mode: 'new', targetModel: 'generic', formData: global.PromptApp.DEFAULTS.new });
    });
    test('status kinds replace prior status classes', () => {
      global.PromptApp.showStatus('error', '錯誤');
      global.PromptApp.showStatus('success', '完成');
      const status = document.getElementById('statusRegion');
      assertEqual(status.textContent, '完成');
      assertEqual(status.classList.contains('status--success'), true);
      assertEqual(status.classList.contains('status--error'), false);
    });
    test('input events and preset buttons render their real document values', () => {
      global.PromptApp.applyDocument({ mode: 'new', targetModel: 'generic', formData: global.PromptApp.DEFAULTS.new });
      const toolName = document.getElementById('toolName');
      toolName.value = '即時更新工具';
      toolName.dispatchEvent(new Event('input', { bubbles: true }));
      assertEqual(document.getElementById('promptPreview').textContent.includes('即時更新工具'), true);
      const targetModel = document.getElementById('targetModel');
      targetModel.value = 'claude';
      targetModel.dispatchEvent(new Event('change', { bubbles: true }));
      assertEqual(document.getElementById('promptPreview').textContent.includes('先界定既有程式範圍並逐檔說明'), true);
      document.getElementById('btnPresetForensics').click();
      assertEqual(global.PromptApp.collectDocument().formData.toolName, '端點資安鑑識與異常檢查工具');
      assertEqual(document.getElementById('promptPreview').textContent.includes('EndpointForensics-Lite'), true);
      global.PromptApp.applyDocument({ mode: 'new', targetModel: 'generic', formData: global.PromptApp.DEFAULTS.new });
    });
    test('clipboard success copies the prompt and denial reports an actionable fallback', async () => {
      let copied = '';
      let writes = 0;
      global.PromptApp.initialize({
        clipboard: { writeText(text) { copied = text; writes += 1; return Promise.resolve(); } }
      });
      const success = await global.PromptApp.copyPrompt();
      assertEqual(success.ok, true);
      assertEqual(copied, document.getElementById('promptPreview').textContent);
      assertEqual(document.getElementById('statusRegion').textContent, '提示詞已複製。');
      global.PromptApp.applyDocument({
        mode: 'new', targetModel: 'generic',
        formData: Object.assign({}, global.PromptApp.DEFAULTS.new, { toolName: '', purpose: '', features: [] })
      });
      const blocked = await global.PromptApp.copyPrompt();
      assertEqual(blocked.ok, false);
      assertEqual(writes, 1);
      assertEqual(document.activeElement.id, 'toolName');

      global.PromptApp.initialize({
        clipboard: { writeText() { return Promise.reject(new Error('denied')); } }
      });
      global.PromptApp.applyDocument({ mode: 'new', targetModel: 'generic', formData: global.PromptApp.DEFAULTS.new });
      const failure = await global.PromptApp.copyPrompt();
      assertEqual(failure.ok, false);
      assertEqual(document.getElementById('statusRegion').textContent, '無法使用剪貼簿，請改用下載。');
      global.PromptApp.initialize();
    });
    test('selected-file wait has a bounded timeout and disconnects its observer', async () => {
      const target = document.createElement('div');
      let observedAfterTimeout = 0;
      let timedOut = false;
      try {
        await waitForConditionWithObserver(
          target,
          () => false,
          records => { observedAfterTimeout += records.length; },
          20
        );
      } catch (error) {
        timedOut = error.message.includes('20 ms');
      }
      target.textContent = 'late mutation';
      await new Promise(resolve => global.setTimeout(resolve, 0));
      assertEqual(timedOut, true);
      assertEqual(observedAfterTimeout, 0);
    });
    test('JSON file import waits for selection and refreshes the preview once', async () => {
      const input = document.getElementById('jsonImport');
      const before = global.PromptApp.collectDocument();
      input.dispatchEvent(new Event('change', { bubbles: true }));
      assertDeepEqual(global.PromptApp.collectDocument(), before);

      let previewUpdates = 0;
      const previewChanged = waitForConditionWithObserver(
        document.getElementById('promptPreview'),
        () => document.getElementById('promptPreview').textContent.includes('File failure'),
        records => { previewUpdates += records.length; },
        1000
      );
      const transfer = new DataTransfer();
      transfer.items.add(new File([JSON.stringify({
        schemaVersion: 1, targetModel: 'claude', mode: 'debug',
        formData: { toolName: 'File Analyzer', errorDesc: 'File failure' }
      })], 'project.json', { type: 'application/json' }));
      input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      await previewChanged;
      assertEqual(global.PromptApp.collectDocument().formData.toolName, 'File Analyzer');
      assertEqual(document.getElementById('promptPreview').textContent.includes('File failure'), true);
      assertEqual(previewUpdates, 1);
      global.PromptApp.applyDocument({ mode: 'new', targetModel: 'generic', formData: global.PromptApp.DEFAULTS.new });
    });
    test('initialization stays usable when global storage access is denied', () => {
      const original = Object.getOwnPropertyDescriptor(global, 'localStorage');
      const preview = document.getElementById('promptPreview').textContent;
      Object.defineProperty(global, 'localStorage', {
        configurable: true,
        get() { throw new Error('storage-denied'); }
      });
      try {
        assertEqual(global.PromptApp.initialize(), global.PromptApp);
        assertEqual(document.getElementById('promptPreview').textContent, preview);
      } finally {
        if (original) Object.defineProperty(global, 'localStorage', original);
        else delete global.localStorage;
      }
    });
    test('an injected storage adapter avoids evaluating denied global storage', () => {
      const original = Object.getOwnPropertyDescriptor(global, 'localStorage');
      const adapter = { getItem() { return null; }, setItem() {}, removeItem() {} };
      let selected = 0;
      const options = {};
      Object.defineProperty(options, 'storage', {
        enumerable: true,
        get() { selected += 1; return adapter; }
      });
      Object.defineProperty(global, 'localStorage', {
        configurable: true,
        get() { throw new Error('storage-denied'); }
      });
      try {
        assertEqual(global.PromptApp.initialize(options), global.PromptApp);
        assertEqual(selected, 1);
      } finally {
        if (original) Object.defineProperty(global, 'localStorage', original);
        else delete global.localStorage;
        global.PromptApp.initialize();
      }
    });
    test('initialization with empty or denied storage writes nothing and keeps generation usable', () => {
      const empty = createFakeStorage();
      global.PromptApp.applyDocument({
        mode: 'new', targetModel: 'generic',
        formData: Object.assign({}, global.PromptApp.DEFAULTS.new, { toolName: 'Keep Empty' })
      });
      assertEqual(global.PromptApp.initialize({ storage: empty }), global.PromptApp);
      assertDeepEqual(empty.getCalls, [PromptStorage.STORAGE_KEY]);
      assertEqual(empty.setCalls.length, 0);
      assertEqual(document.getElementById('saveLocally').checked, false);
      assertEqual(document.getElementById('promptPreview').textContent.includes('Keep Empty'), true);

      const denied = createFakeStorage({}, { getItem: 'storage denied' });
      const before = global.PromptApp.collectDocument();
      assertEqual(global.PromptApp.initialize({ storage: denied }), global.PromptApp);
      assertDeepEqual(denied.getCalls, [PromptStorage.STORAGE_KEY]);
      assertEqual(denied.setCalls.length, 0);
      assertEqual(document.getElementById('saveLocally').checked, false);
      assertDeepEqual(global.PromptApp.collectDocument(), before);
      assertEqual(global.PromptApp.renderPrompt().ok, true);
    });
    test('a valid stored project restores as prior opt-in without an initialization write', () => {
      const stored = PromptStorage.createPersistableProject({
        mode: 'new', targetModel: 'gemini',
        formData: Object.assign({}, global.PromptApp.DEFAULTS.new, {
          toolName: 'Restored Tool', purpose: 'Restored purpose', features: ['Restored feature']
        })
      });
      const fake = createFakeStorage({ [PromptStorage.STORAGE_KEY]: JSON.stringify(stored) });
      global.PromptApp.applyDocument({ mode: 'new', targetModel: 'generic', formData: global.PromptApp.DEFAULTS.new });
      global.PromptApp.initialize({ storage: fake });

      assertEqual(fake.setCalls.length, 0);
      assertEqual(fake.getCalls[0], PromptStorage.STORAGE_KEY);
      assertEqual(document.getElementById('saveLocally').checked, true);
      assertEqual(global.PromptApp.collectDocument().targetModel, 'gemini');
      assertEqual(global.PromptApp.collectDocument().formData.toolName, 'Restored Tool');
    });
    test('invalid stored data leaves the form untouched and persistence disabled', () => {
      const invalidText = '{"schemaVersion":0,"formData":{"toolName":"Do not apply"}}';
      const fake = createFakeStorage({ [PromptStorage.STORAGE_KEY]: invalidText });
      global.PromptApp.applyDocument({
        mode: 'new', targetModel: 'claude',
        formData: Object.assign({}, global.PromptApp.DEFAULTS.new, { toolName: 'Keep Current' })
      });
      const before = global.PromptApp.collectDocument();
      const restored = global.PromptApp.initialize({ storage: fake });

      assertEqual(restored, global.PromptApp);
      assertDeepEqual(fake.getCalls, [PromptStorage.STORAGE_KEY]);
      assertDeepEqual(global.PromptApp.collectDocument(), before);
      assertEqual(document.getElementById('saveLocally').checked, false);
      assertEqual(fake.setCalls.length, 0);
      assertEqual(fake.value(PromptStorage.STORAGE_KEY), invalidText);
    });
    test('opt-in immediately saves only the new-project form and shows the privacy reminder', () => {
      const fake = createFakeStorage();
      global.PromptApp.initialize({ storage: fake });
      global.PromptApp.applyDocument({
        mode: 'new', targetModel: 'chatgpt',
        formData: Object.assign({}, global.PromptApp.DEFAULTS.new, {
          toolName: 'Safe Project', purpose: 'Safe purpose', features: ['Safe feature']
        })
      });
      const checkbox = document.getElementById('saveLocally');
      checkbox.checked = true;
      checkbox.dispatchEvent(new Event('change', { bubbles: true }));
      const saved = fake.lastJson();

      assertEqual(fake.setCalls.length, 1);
      assertEqual(fake.setCalls[0].key, PromptStorage.STORAGE_KEY);
      assertEqual(document.getElementById('saveLocally').checked, true);
      assertEqual(saved.mode, 'new');
      assertEqual(saved.formData.toolName, 'Safe Project');
      ['errorDesc', 'codeSnippet', 'attempted'].forEach(key =>
        assertEqual(Object.prototype.hasOwnProperty.call(saved.formData, key), false));
      assertEqual(document.getElementById('statusRegion').textContent.includes('除錯'), true);
      assertEqual(document.getElementById('statusRegion').textContent.includes('不會保存'), true);
      document.getElementById('toolName').value = 'Safe Project Updated';
      document.getElementById('toolName').dispatchEvent(new Event('input', { bubbles: true }));
      assertEqual(fake.setCalls.length, 2);
      assertEqual(fake.lastJson().formData.toolName, 'Safe Project Updated');
    });
    test('opt-in from debug mode saves the hidden new-project state as mode new', () => {
      const fake = createFakeStorage();
      global.PromptApp.initialize({ storage: fake });
      global.PromptApp.applyDocument({
        mode: 'new', targetModel: 'generic',
        formData: Object.assign({}, global.PromptApp.DEFAULTS.new, { toolName: 'Hidden Safe State' })
      });
      global.PromptApp.applyDocument({
        mode: 'debug', targetModel: 'claude',
        formData: Object.assign({}, global.PromptApp.DEFAULTS.debug, {
          toolName: 'Debug Tool', errorDesc: 'secret error', attempted: 'secret attempt',
          codeSnippet: 'secret code'
        })
      });
      global.PromptApp.setPersistenceEnabled(true);
      const saved = fake.lastJson();

      assertEqual(saved.mode, 'new');
      assertEqual(saved.formData.toolName, 'Hidden Safe State');
      assertEqual(JSON.stringify(saved).includes('secret'), false);
    });
    test('save failure disables future writes and preserves the in-memory form', () => {
      const fake = createFakeStorage({}, { setItem: 'quota denied' });
      global.PromptApp.initialize({ storage: fake });
      global.PromptApp.applyDocument({
        mode: 'new', targetModel: 'generic',
        formData: Object.assign({}, global.PromptApp.DEFAULTS.new, { toolName: 'Unsaved In Memory' })
      });
      const before = global.PromptApp.collectDocument();
      const failed = global.PromptApp.setPersistenceEnabled(true);
      const failureStatus = document.getElementById('statusRegion').textContent;
      document.getElementById('toolName').value = 'Still In Memory';
      document.getElementById('toolName').dispatchEvent(new Event('input', { bubbles: true }));

      assertEqual(failed.ok, false);
      assertEqual(fake.setCalls.length, 1);
      assertEqual(document.getElementById('saveLocally').checked, false);
      assertEqual(before.formData.toolName, 'Unsaved In Memory');
      assertEqual(global.PromptApp.collectDocument().formData.toolName, 'Still In Memory');
      assertEqual(failureStatus.includes('無法保存'), true);
    });
    test('an automatic save failure is not hidden by a preset success status', () => {
      const fake = createFakeStorage();
      const setItem = fake.setItem.bind(fake);
      fake.setItem = function (key, value) {
        if (this.setCalls.length === 1) {
          this.setCalls.push({ key, value: String(value) });
          throw new Error('later write denied');
        }
        setItem(key, value);
      };
      global.PromptApp.initialize({ storage: fake });
      global.PromptApp.setPersistenceEnabled(true);
      document.getElementById('btnPresetNetwork').click();

      assertEqual(fake.setCalls.length, 2);
      assertEqual(document.getElementById('saveLocally').checked, false);
      assertEqual(global.PromptApp.collectDocument().formData.toolName, '企業網路連線快速診斷工具');
      assertEqual(document.getElementById('statusRegion').textContent.includes('無法保存'), true);
    });
    test('debug changes never trigger persistence writes', () => {
      const fake = createFakeStorage();
      global.PromptApp.initialize({ storage: fake });
      global.PromptApp.applyDocument({ mode: 'new', targetModel: 'generic', formData: global.PromptApp.DEFAULTS.new });
      global.PromptApp.applyDocument({
        mode: 'debug', targetModel: 'generic',
        formData: Object.assign({}, global.PromptApp.DEFAULTS.debug, { toolName: 'Debug Tool', errorDesc: 'First' })
      });
      global.PromptApp.setPersistenceEnabled(true);
      const writesAfterOptIn = fake.setCalls.length;
      const error = document.getElementById('dbgErrorDesc');
      error.value = 'Changed secret';
      error.dispatchEvent(new Event('input', { bubbles: true }));
      error.dispatchEvent(new Event('change', { bubbles: true }));

      assertEqual(fake.setCalls.length, writesAfterOptIn);
      assertEqual(JSON.stringify(fake.lastJson()).includes('Changed secret'), false);
    });
    test('clear removes only the project key, disables writes, and reports status', () => {
      const otherKey = 'unrelated';
      const fake = createFakeStorage({ [otherKey]: 'keep' });
      global.PromptApp.initialize({ storage: fake });
      global.PromptApp.setPersistenceEnabled(true);
      const writesBeforeClear = fake.setCalls.length;
      document.getElementById('btnClearStorage').click();
      const clearStatus = document.getElementById('statusRegion').textContent;
      document.getElementById('toolName').value = 'After clear';
      document.getElementById('toolName').dispatchEvent(new Event('input', { bubbles: true }));

      assertDeepEqual(fake.removeCalls, [PromptStorage.STORAGE_KEY]);
      assertEqual(fake.value(PromptStorage.STORAGE_KEY), null);
      assertEqual(fake.value(otherKey), 'keep');
      assertEqual(fake.setCalls.length, writesBeforeClear);
      assertEqual(document.getElementById('saveLocally').checked, false);
      assertEqual(clearStatus.includes('已清除'), true);
    });
    test('clear failure still disables persistence and reports the adapter error', () => {
      const fake = createFakeStorage({}, { removeItem: 'clear denied' });
      global.PromptApp.initialize({ storage: fake });
      global.PromptApp.setPersistenceEnabled(true);
      const writesBeforeClear = fake.setCalls.length;
      const result = global.PromptApp.clearPersistedProject();
      const clearStatus = document.getElementById('statusRegion').textContent;
      document.getElementById('toolName').value = 'No future write';
      document.getElementById('toolName').dispatchEvent(new Event('input', { bubbles: true }));

      assertEqual(result.ok, false);
      assertEqual(fake.removeCalls.length, 1);
      assertEqual(fake.setCalls.length, writesBeforeClear);
      assertEqual(document.getElementById('saveLocally').checked, false);
      assertEqual(clearStatus.includes('無法清除'), true);
    });

    test('turning persistence off removes consent state so reload and edits do not resume writes', () => {
      const fake = createFakeStorage();
      global.PromptApp.initialize({ storage: fake });
      global.PromptApp.setPersistenceEnabled(true);
      const writesAfterEnable = fake.setCalls.length;
      const disabled = global.PromptApp.setPersistenceEnabled(false);

      assertEqual(disabled.ok, true);
      assertEqual(fake.value(PromptStorage.STORAGE_KEY), null);
      assertDeepEqual(fake.removeCalls, [PromptStorage.STORAGE_KEY]);
      global.PromptApp.initialize({ storage: fake });
      document.getElementById('toolName').value = 'Edit after reload';
      document.getElementById('toolName').dispatchEvent(new Event('input', { bubbles: true }));
      assertEqual(document.getElementById('saveLocally').checked, false);
      assertEqual(fake.setCalls.length, writesAfterEnable);
    });
    test('turning persistence off reports removal failure and never performs more writes in memory', () => {
      const fake = createFakeStorage({}, { removeItem: 'remove denied' });
      global.PromptApp.initialize({ storage: fake });
      global.PromptApp.setPersistenceEnabled(true);
      const writesBeforeDisable = fake.setCalls.length;
      const failed = global.PromptApp.setPersistenceEnabled(false);
      const failureStatus = document.getElementById('statusRegion').textContent;
      document.getElementById('toolName').value = 'Do not write after failed removal';
      document.getElementById('toolName').dispatchEvent(new Event('input', { bubbles: true }));

      assertEqual(failed.ok, false);
      assertEqual(document.getElementById('saveLocally').checked, false);
      assertEqual(fake.setCalls.length, writesBeforeDisable);
      assertEqual(failureStatus.includes('無法移除'), true);
      assertEqual(failureStatus.includes('重新載入'), true);
    });
    test('new-project import saves immediately when persistence is enabled', () => {
      const fake = createFakeStorage();
      global.PromptApp.initialize({ storage: fake });
      global.PromptApp.setPersistenceEnabled(true);
      const writesBeforeImport = fake.setCalls.length;
      const result = global.PromptApp.importJsonText(JSON.stringify({
        schemaVersion: 1, targetModel: 'gemini', mode: 'new',
        formData: { toolName: 'Imported Saved Tool', purpose: 'Imported purpose', features: ['Imported feature'] }
      }));

      assertEqual(result.ok, true);
      assertEqual(fake.setCalls.length, writesBeforeImport + 1);
      assertEqual(fake.lastJson().formData.toolName, 'Imported Saved Tool');
    });
    test('debug import never saves evidence while persistence is enabled', () => {
      const fake = createFakeStorage();
      global.PromptApp.initialize({ storage: fake });
      global.PromptApp.setPersistenceEnabled(true);
      const writesBeforeImport = fake.setCalls.length;
      const result = global.PromptApp.importJsonText(JSON.stringify({
        schemaVersion: 1, targetModel: 'claude', mode: 'debug',
        formData: { toolName: 'Imported Debug', errorDesc: 'secret error', codeSnippet: 'secret code', attempted: 'secret attempt' }
      }));

      assertEqual(result.ok, true);
      assertEqual(fake.setCalls.length, writesBeforeImport);
      assertEqual(JSON.stringify(fake.lastJson()).includes('secret'), false);
    });
    test('failed save after new-project import preserves import, disables persistence, and reports failure', () => {
      const fake = createFakeStorage();
      global.PromptApp.initialize({ storage: fake });
      global.PromptApp.setPersistenceEnabled(true);
      fake.setItem = function (key, value) {
        this.setCalls.push({ key, value: String(value) });
        throw new Error('import save denied');
      };
      const result = global.PromptApp.importJsonText(JSON.stringify({
        schemaVersion: 1, targetModel: 'chatgpt', mode: 'new',
        formData: { toolName: 'Imported In Memory', purpose: 'Imported purpose', features: ['Imported feature'] }
      }));

      assertEqual(result.ok, true);
      assertEqual(global.PromptApp.collectDocument().formData.toolName, 'Imported In Memory');
      assertEqual(document.getElementById('saveLocally').checked, false);
      assertEqual(document.getElementById('statusRegion').textContent.includes('無法保存'), true);
    });
    test('mutating smoke tests leave the real project key byte-for-byte unchanged', () => {
      assertEqual(global.localStorage.getItem(global.PromptStorage.STORAGE_KEY), realStorageValueBeforeSmoke);
    });
    return global.TestHarness.run();
  };
})(window);
