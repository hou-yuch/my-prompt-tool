(function (global) {
  'use strict';

  // Assertions inspect the loaded application, including its browser layout.
  global.runAppSmokeTests = function () {
    const { test, assertEqual, assertDeepEqual } = global.TestHarness;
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
      assertEqual(document.querySelectorAll('script[src^="http"]').length, 0);
      assertEqual(document.querySelectorAll('script:not([src]), script[type="module"]').length, 0);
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
        'copyPrompt', 'downloadPrompt', 'exportJson', 'importJsonText', 'initialize']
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
    test('JSON file import waits for selection and refreshes the preview once', async () => {
      const input = document.getElementById('jsonImport');
      const before = global.PromptApp.collectDocument();
      input.dispatchEvent(new Event('change', { bubbles: true }));
      assertDeepEqual(global.PromptApp.collectDocument(), before);

      let previewUpdates = 0;
      let resolvePreview;
      const previewChanged = new Promise(resolve => { resolvePreview = resolve; });
      const observer = new MutationObserver(records => {
        previewUpdates += records.length;
        if (document.getElementById('promptPreview').textContent.includes('File failure')) resolvePreview();
      });
      observer.observe(document.getElementById('promptPreview'), { childList: true, characterData: true, subtree: true });
      const transfer = new DataTransfer();
      transfer.items.add(new File([JSON.stringify({
        schemaVersion: 1, targetModel: 'claude', mode: 'debug',
        formData: { toolName: 'File Analyzer', errorDesc: 'File failure' }
      })], 'project.json', { type: 'application/json' }));
      input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      await previewChanged;
      observer.disconnect();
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
    return global.TestHarness.run();
  };
})(window);
