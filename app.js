(function (global) {
  'use strict';

  const NEW_FIELDS = Object.freeze([
    ['toolName', 'toolName'], ['toolEnName', 'toolEnName'], ['toolType', 'toolType'],
    ['targetUsers', 'targetUsers'], ['environment', 'environment'], ['deployScale', 'deployScale'],
    ['purpose', 'purpose'], ['osEnv', 'osEnv'], ['psVersion', 'psVersion'],
    ['guiTech', 'guiTech'], ['adminPrivilege', 'adminPrivilege'],
    ['runtimeThirdParty', 'runtimeThirdParty'], ['packagingTool', 'packagingTool'],
    ['queryTargets', 'queryTargets'], ['actionTypes', 'actionTypes'],
    ['outputResults', 'outputResults'], ['guiLayout', 'guiLayout'],
    ['guiPresentation', 'guiPresentation'], ['exportFormats', 'exportFormats'],
    ['riskAssessment', 'riskAssessment'], ['mitreIntelligence', 'mitreIntelligence'],
    ['specialConstraints', 'specialConstraints']
  ]);
  const DEBUG_FIELDS = Object.freeze([
    ['toolName', 'dbgToolName'], ['fileScope', 'dbgFileScope'], ['psVersion', 'dbgPsVersion'],
    ['regression', 'dbgRegression'], ['errorDesc', 'dbgErrorDesc'], ['expected', 'dbgExpected'],
    ['actual', 'dbgActual'], ['attempted', 'dbgAttempted'], ['codeSnippet', 'dbgCodeSnippet'],
    ['fixScope', 'dbgFixScope'], ['severity', 'dbgSeverity'], ['acceptance', 'dbgAcceptance']
  ]);

  const DEFAULTS = Object.freeze({
    new: Object.freeze({
      toolName: '企業級網路與系統綜合診斷工具',
      toolEnName: 'WinSysNet-Diagnostics',
      toolType: '綜合管理工具',
      targetUsers: 'IT 系統管理員 / 網路工程師',
      environment: 'Active Directory 企業網域環境 (AD Domain Joined)',
      deployScale: '100 台 (中型企業 / 部署至部門)',
      purpose: '解決企業端點連線異常、DNS 解析慢、防火牆阻擋、異常啟動項與服務健康度的診斷與自動修復。',
      osEnv: 'Windows 10 / Windows 11 / Windows Server 通用',
      psVersion: 'Windows PowerShell 5.1 (預設相容性優先)',
      guiTech: 'WinForms (System.Windows.Forms)',
      adminPrivilege: '全部需系統管理員權限 (Run as Administrator)',
      runtimeThirdParty: 'none',
      packagingTool: 'ps2exe',
      features: Object.freeze([
        '網路介面與 Gateway / DNS 延遲與封包遺失診斷',
        '異常系統服務與 Auto-start 啟動項檢視',
        '關鍵 Windows 事件日誌 (Event Log 4625/4624 等) 統計分析',
        '防火牆規則與對外連線 Socket 風險檢測',
        '一鍵產出 JSON/HTML 診斷報告與建議修復措施'
      ]),
      queryTargets: 'IP, DNS, Process, Service, Registry, Event Log',
      actionTypes: '查詢、診斷、停用、重設、匯出、修復建議',
      outputResults: '結構化物件、風險分數、診斷分析報告、建議修復步驟',
      guiLayout: '1450 × 900【全功能控制台】(左側分類選單、中央 DataGridView、右側屬性與按鈕、下方彩色 Log)',
      guiPresentation: 'DataGridView (表格化呈現，支援排序與顏色標示)',
      exportFormats: 'CSV／JSON／HTML／TXT 完整支援',
      riskAssessment: 'score100',
      mitreIntelligence: '需要對應 MITRE ATT&CK 框架與異常行為偵測',
      specialConstraints: '嚴禁阻塞 UI 線程；所有背景任務需支援 CancellationToken/Runspace 取消；危險變更（如停用服務、刪除登錄檔或重設網路）必須強制二次確認並自動備份設定。'
    }),
    debug: Object.freeze({
      toolName: '',
      fileScope: '',
      psVersion: 'Windows PowerShell 5.1',
      regression: '是，先前版本正常，近期變更後開始出現',
      errorDesc: '',
      expected: '',
      actual: '',
      attempted: '',
      codeSnippet: '',
      fixScope: '僅修改必要行數，不得大範圍重構未受影響的程式碼',
      severity: '高 (功能異常但有暫時替代方案)',
      acceptance: '修復後需說明根因；提供修改前後 diff；並列出至少 3 項需人工重新測試的既有功能點，確保未產生副作用。'
    })
  });

  const PRESETS = Object.freeze({
    network: Object.freeze({
      toolName: '企業網路連線快速診斷工具',
      toolEnName: 'Enterprise-Network-Diagnostics',
      toolType: '網路診斷',
      purpose: '快速檢測企業電腦連線、DNS 延遲、Gateway 封包遺失、Proxy 與防火牆狀態並提供一鍵修復。',
      features: Object.freeze([
        '自動測試 Default Gateway, DNS, WAN 網路連線與延遲',
        '檢查與重設 Winsock / TCP IP Stack / DNS Cache',
        '偵測作用中網路卡與 IP/DHCP 配置狀態',
        '一鍵產出 HTML 網路健康檢查報告'
      ])
    }),
    forensics: Object.freeze({
      toolName: '端點資安鑑識與異常檢查工具',
      toolEnName: 'EndpointForensics-Lite',
      toolType: '資安鑑識 / 事件分析',
      targetUsers: 'SOC 資安分析師 / 端點鑑識專家',
      environment: '企業零信任 (Zero Trust) 嚴格管控端點',
      purpose: '協助 SOC 分析師快速採集端點 Persistence（啟動項、服務、排程工作）與網路異常連線。',
      features: Object.freeze([
        '盤點啟動項、服務與排程工作等持久化機制',
        '分析作用中程序、網路連線與可疑端點',
        '彙整安全事件記錄並保留原始證據',
        '輸出可稽核的端點鑑識報告'
      ])
    })
  });

  let currentMode = 'new';
  let listenersBound = false;
  let initialized = false;
  let persistenceEnabled = false;
  let dependencies;

  function isSmokeMode() {
    return new URLSearchParams(global.location.search).get('smoke') === '1';
  }

  function createMemoryStorageAdapter() {
    const values = {};
    return {
      getItem(key) {
        return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null;
      },
      setItem(key, value) {
        values[key] = String(value);
      },
      removeItem(key) {
        delete values[key];
      }
    };
  }

  function defaultDependencies(options) {
    const defaults = {
      clipboard: global.navigator && global.navigator.clipboard,
      url: global.URL,
      Blob: global.Blob,
      confirm: typeof global.confirm === 'function' ? global.confirm.bind(global) : () => false,
      FileReader: global.FileReader
    };
    if (!Object.prototype.hasOwnProperty.call(options, 'storage')) {
      if (dependencies && Object.prototype.hasOwnProperty.call(dependencies, 'storage')) {
        defaults.storage = dependencies.storage;
      } else {
        try {
          defaults.storage = global.localStorage;
        } catch (error) {
          defaults.storage = null;
        }
      }
    }
    return defaults;
  }

  function cloneFormData(source) {
    const copy = {};
    Object.keys(source).forEach(key => {
      copy[key] = Array.isArray(source[key]) ? source[key].slice() : source[key];
    });
    return copy;
  }

  function fieldsFor(mode) {
    return mode === 'debug' ? DEBUG_FIELDS : NEW_FIELDS;
  }

  function setControlValue(control, value) {
    const next = typeof value === 'string' ? value : '';
    if (control.tagName === 'SELECT') {
      control.querySelectorAll('option[data-imported="true"]').forEach(option => option.remove());
      if (next && ![...control.options].some(option => option.value === next)) {
        const option = document.createElement('option');
        option.value = next;
        option.textContent = next;
        option.setAttribute('data-imported', 'true');
        control.append(option);
      }
    }
    control.value = next;
  }

  function createFeatureRow(value, index) {
    const row = document.createElement('div');
    row.className = 'feature-row';
    const field = document.createElement('div');
    field.className = 'field';
    const label = document.createElement('label');
    const input = document.createElement('input');
    const button = document.createElement('button');
    const number = index + 1;
    const inputId = `feature-${number}`;

    label.setAttribute('for', inputId);
    label.textContent = `功能 ${number}`;
    input.id = inputId;
    input.name = 'features';
    input.className = 'feature-item';
    input.type = 'text';
    input.value = typeof value === 'string' ? value : '';
    button.type = 'button';
    button.id = `btnRemoveFeature-${number}`;
    button.className = 'button--danger';
    button.setAttribute('data-action', 'remove-feature');
    button.setAttribute('aria-label', `移除功能 ${number}`);
    button.textContent = '移除';
    field.append(label, input);
    row.append(field, button);
    return row;
  }

  function renderFeatureRows(values) {
    const list = document.getElementById('featureList');
    list.replaceChildren();
    values.forEach((value, index) => list.append(createFeatureRow(value, index)));
  }

  function renumberFeatureRows() {
    document.querySelectorAll('#featureList .feature-row').forEach((row, index) => {
      const number = index + 1;
      const input = row.querySelector('.feature-item');
      const label = row.querySelector('label');
      const button = row.querySelector('[data-action="remove-feature"]');
      const inputId = `feature-${number}`;
      input.id = inputId;
      label.setAttribute('for', inputId);
      label.textContent = `功能 ${number}`;
      button.id = `btnRemoveFeature-${number}`;
      button.setAttribute('aria-label', `移除功能 ${number}`);
    });
  }

  function collectNewProjectDocument() {
    const formData = {};
    NEW_FIELDS.forEach(([key, id]) => {
      formData[key] = document.getElementById(id).value;
    });
    formData.features = [...document.querySelectorAll('#featureList .feature-item')]
      .map(input => input.value);
    const ordered = {};
    Object.keys(DEFAULTS.new).forEach(key => {
      ordered[key] = key === 'features' ? formData.features : formData[key];
    });
    return { mode: 'new', targetModel: document.getElementById('targetModel').value, formData: ordered };
  }

  function collectDocument() {
    if (currentMode === 'new') return collectNewProjectDocument();
    const formData = {};
    fieldsFor(currentMode).forEach(([key, id]) => {
      formData[key] = document.getElementById(id).value;
    });
    return {
      mode: currentMode,
      targetModel: document.getElementById('targetModel').value,
      formData
    };
  }

  function setPersistenceControl(enabled) {
    persistenceEnabled = enabled;
    document.getElementById('saveLocally').checked = enabled;
  }

  function savePersistedNewProject() {
    if (!persistenceEnabled) return { ok: true, skipped: true };
    const result = global.PromptStorage.saveProject(dependencies.storage, collectNewProjectDocument());
    if (!result.ok) {
      setPersistenceControl(false);
      showStatus('error', `無法保存本機資料：${result.error}`);
    }
    return result;
  }

  function setPersistenceEnabled(enabled) {
    if (enabled !== true) {
      setPersistenceControl(false);
      const removed = global.PromptStorage.clearProject(dependencies.storage);
      if (removed.ok) {
        showStatus('success', '已移除本機保存資料並關閉本機保存；目前表單內容保持不變。');
      } else {
        showStatus('error', `已停止本次頁面的後續保存，但無法移除本機資料：${removed.error}。重新載入時可能再次恢復保存，請排除儲存空間問題後再清除。`);
      }
      return Object.assign({}, removed, { enabled: false });
    }
    setPersistenceControl(true);
    const result = savePersistedNewProject();
    if (result.ok) {
      showStatus('success', '已啟用本機保存：僅保存一般新專案設定；不會保存除錯錯誤、程式碼或其他除錯內容。');
    }
    return result;
  }

  function restorePersistedProject() {
    setPersistenceControl(false);
    const result = global.PromptStorage.loadProject(dependencies.storage);
    if (!result.ok) {
      showStatus('error', `無法讀取本機資料，本機保存維持關閉：${result.error}`);
      return result;
    }
    if (result.document) {
      applyDocument(result.document);
      setPersistenceControl(true);
    }
    return result;
  }

  function clearPersistedProject() {
    setPersistenceControl(false);
    const result = global.PromptStorage.clearProject(dependencies.storage);
    if (result.ok) {
      showStatus('success', '已清除本機資料，並關閉本機保存。');
    } else {
      showStatus('error', `無法清除本機資料：${result.error}`);
    }
    return result;
  }

  function setMode(mode) {
    currentMode = mode === 'debug' ? 'debug' : 'new';
    const newPanel = document.getElementById('modeNewProjectForm');
    const debugPanel = document.getElementById('modeDebugForm');
    const newActive = currentMode === 'new';
    newPanel.classList.toggle('hidden', !newActive);
    newPanel.querySelectorAll('input, select, textarea, button').forEach(control => {
      control.disabled = !newActive;
    });
    debugPanel.classList.toggle('hidden', newActive);
    debugPanel.disabled = newActive;
    document.getElementById('btnModeNew').setAttribute('aria-pressed', String(newActive));
    document.getElementById('btnModeDebug').setAttribute('aria-pressed', String(!newActive));
    document.getElementById('btnPresetNetwork').classList.toggle('hidden', !newActive);
    document.getElementById('btnPresetForensics').classList.toggle('hidden', !newActive);
  }

  function applyModeData(mode, data) {
    const merged = Object.assign(cloneFormData(DEFAULTS[mode]), data || {});
    fieldsFor(mode).forEach(([key, id]) => setControlValue(document.getElementById(id), merged[key]));
    if (mode === 'new') {
      renderFeatureRows(Array.isArray(merged.features) ? merged.features : DEFAULTS.new.features);
    }
  }

  function applyDocument(input) {
    const source = input && typeof input === 'object' ? input : {};
    const mode = source.mode === 'debug' ? 'debug' : 'new';
    setMode(mode);
    applyModeData(mode, source.formData);
    if (global.PromptEngine.TARGET_MODELS.includes(source.targetModel)) {
      document.getElementById('targetModel').value = source.targetModel;
    }
    return renderPrompt();
  }

  function clearErrors() {
    document.querySelectorAll('.field-error').forEach(error => { error.textContent = ''; });
    document.querySelectorAll('[aria-invalid="true"]').forEach(control => control.removeAttribute('aria-invalid'));
  }

  function errorElements(field) {
    const map = currentMode === 'debug'
      ? { targetModel: ['targetModel', 'targetModelError'], toolName: ['dbgToolName', 'dbgToolNameError'], errorDesc: ['dbgErrorDesc', 'dbgErrorDescError'] }
      : { targetModel: ['targetModel', 'targetModelError'], toolName: ['toolName', 'toolNameError'], purpose: ['purpose', 'purposeError'], features: ['featureList', 'featuresError'] };
    const pair = map[field];
    if (!pair) return null;
    const control = field === 'features'
      ? document.querySelector('#featureList .feature-item') || document.getElementById('btnAddFeature')
      : document.getElementById(pair[0]);
    return { control, invalidTarget: field === 'features' ? document.getElementById('featureList').closest('fieldset') : control, error: document.getElementById(pair[1]) };
  }

  function showStatus(kind, message) {
    const status = document.getElementById('statusRegion');
    ['success', 'warning', 'error'].forEach(name => status.classList.remove(`status--${name}`));
    if (['success', 'warning', 'error'].includes(kind)) status.classList.add(`status--${kind}`);
    status.textContent = String(message || '');
  }

  function renderPrompt(options) {
    const settings = options || {};
    clearErrors();
    const result = global.PromptEngine.generatePrompt(collectDocument());
    const preview = document.getElementById('promptPreview');
    const count = document.getElementById('charCount');
    if (!result.ok) {
      result.errors.forEach(error => {
        const elements = errorElements(error.field);
        if (!elements) return;
        elements.error.textContent = error.message;
        elements.invalidTarget.setAttribute('aria-invalid', 'true');
      });
      preview.textContent = '';
      count.textContent = '總字數：0 字';
      showStatus('warning', '請修正必填欄位後再輸出提示詞。');
      if (settings.focusErrors && result.errors.length) {
        const first = errorElements(result.errors[0].field);
        if (first && first.control) first.control.focus({ preventScroll: false });
      }
      return result;
    }
    preview.textContent = result.markdown;
    count.textContent = `總字數：${result.markdown.length} 字`;
    showStatus('success', '提示詞預覽已更新。');
    return result;
  }

  function isDirty() {
    return JSON.stringify(collectDocument().formData) !== JSON.stringify(DEFAULTS[currentMode]);
  }

  function resetCurrentMode(options) {
    const settings = options || {};
    if (!isDirty()) return { reset: false, reason: 'clean' };
    let confirmed = settings.confirmed;
    if (!Object.prototype.hasOwnProperty.call(settings, 'confirmed')) {
      confirmed = dependencies.confirm('確定要重設目前模式的所有欄位嗎？');
    }
    if (!confirmed) return { reset: false, reason: 'cancelled' };
    applyModeData(currentMode, DEFAULTS[currentMode]);
    renderPrompt();
    const saved = currentMode === 'new' ? savePersistedNewProject() : { ok: true };
    if (saved.ok) showStatus('success', '目前模式已重設。');
    return { reset: true };
  }

  function safeBaseName(value) {
    const cleaned = String(value || '').replace(/[<>:"/\\|?*\u0000-\u001f]/g, '').replace(/[. ]+$/g, '').trim();
    return cleaned || 'Prompt';
  }

  function downloadBlob(content, type, filename) {
    let objectUrl = '';
    let link = null;
    try {
      const blob = new dependencies.Blob([content], { type });
      objectUrl = dependencies.url.createObjectURL(blob);
      link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.append(link);
      link.click();
      return { ok: true, filename };
    } catch (error) {
      showStatus('error', '無法建立下載檔案，請保留預覽內容後再試。');
      return { ok: false, error };
    } finally {
      if (link) link.remove();
      if (objectUrl && dependencies.url && typeof dependencies.url.revokeObjectURL === 'function') {
        dependencies.url.revokeObjectURL(objectUrl);
      }
    }
  }

  async function copyPrompt() {
    const result = renderPrompt({ focusErrors: true });
    if (!result.ok) return result;
    try {
      if (!dependencies.clipboard || typeof dependencies.clipboard.writeText !== 'function') {
        throw new Error('Clipboard API unavailable');
      }
      await dependencies.clipboard.writeText(result.markdown);
      showStatus('success', '提示詞已複製。');
      return { ok: true };
    } catch (error) {
      showStatus('error', '無法使用剪貼簿，請改用下載。');
      return { ok: false, error };
    }
  }

  function downloadPrompt() {
    const result = renderPrompt({ focusErrors: true });
    if (!result.ok) return result;
    const documentState = collectDocument();
    const suffix = documentState.mode === 'debug' ? 'DebugPrompt' : 'Prompt';
    const filename = `${safeBaseName(documentState.formData.toolName)}_${suffix}.md`;
    const downloaded = downloadBlob(result.markdown, 'text/markdown;charset=utf-8', filename);
    if (downloaded.ok) showStatus('success', 'Markdown 提示詞已下載。');
    return downloaded;
  }

  function exportJson() {
    const result = renderPrompt({ focusErrors: true });
    if (!result.ok) return result;
    const documentState = collectDocument();
    const exported = global.PromptStorage.createExportDocument(documentState);
    const filename = `${safeBaseName(documentState.formData.toolName)}_PromptProject.json`;
    const downloaded = downloadBlob(JSON.stringify(exported, null, 2), 'application/json;charset=utf-8', filename);
    if (downloaded.ok) showStatus('success', 'JSON 專案已匯出。');
    return Object.assign(downloaded, { document: exported });
  }

  function importJsonText(text) {
    const parsed = global.PromptStorage.parseImport(text);
    if (!parsed.ok) {
      showStatus('error', `匯入失敗：${parsed.error}`);
      return parsed;
    }
    const current = collectDocument();
    const importedDocument = {
      mode: parsed.document.mode || current.mode,
      targetModel: parsed.document.targetModel || current.targetModel,
      formData: parsed.document.formData
    };
    applyDocument(importedDocument);
    let persistence = { ok: true, skipped: true };
    if (importedDocument.mode === 'new' && persistenceEnabled) {
      persistence = savePersistedNewProject();
      if (!persistence.ok) return Object.assign({}, parsed, { persistence });
    }
    if (parsed.warnings.length) {
      showStatus('warning', `JSON 已匯入；${parsed.warnings.join('；')}`);
    } else {
      showStatus('success', 'JSON 專案已匯入。');
    }
    return Object.assign({}, parsed, { persistence });
  }

  function readSelectedFile(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    if (typeof file.text === 'function') {
      file.text()
        .then(importJsonText)
        .catch(error => showStatus('error', `無法讀取匯入檔案：${error.message}`));
      return;
    }
    const reader = new dependencies.FileReader();
    reader.addEventListener('load', () => importJsonText(String(reader.result || '')));
    reader.addEventListener('error', () => showStatus('error', '無法讀取匯入檔案。'));
    reader.readAsText(file);
  }

  function loadPreset(name) {
    const preset = PRESETS[name];
    if (!preset) return;
    applyDocument({
      mode: 'new',
      targetModel: document.getElementById('targetModel').value,
      formData: Object.assign(cloneFormData(DEFAULTS.new), cloneFormData(preset))
    });
    const saved = savePersistedNewProject();
    if (saved.ok) {
      showStatus('success', name === 'network' ? '已載入網路診斷範例。' : '已載入資安鑑識範例。');
    }
  }

  function handleClick(event) {
    const button = event.target.closest && event.target.closest('button');
    if (!button) return;
    if (button.id === 'btnModeNew' || button.id === 'btnModeDebug') {
      setMode(button.id === 'btnModeDebug' ? 'debug' : 'new');
      renderPrompt();
    } else if (button.id === 'btnAddFeature') {
      const list = document.getElementById('featureList');
      list.append(createFeatureRow('', list.querySelectorAll('.feature-row').length));
      renderPrompt();
      savePersistedNewProject();
    } else if (button.matches('[data-action="remove-feature"]')) {
      button.closest('.feature-row').remove();
      renumberFeatureRows();
      renderPrompt();
      savePersistedNewProject();
    } else if (button.id === 'btnReset') {
      resetCurrentMode({});
    } else if (button.id === 'btnCopy') {
      copyPrompt();
    } else if (button.id === 'btnDownload') {
      downloadPrompt();
    } else if (button.id === 'btnExportJson') {
      exportJson();
    } else if (button.id === 'btnClearStorage') {
      clearPersistedProject();
    } else if (button.id === 'btnPresetNetwork') {
      loadPreset('network');
    } else if (button.id === 'btnPresetForensics') {
      loadPreset('forensics');
    }
  }

  function handleInput(event) {
    if (event.target.matches('input, select, textarea') &&
        event.target.id !== 'jsonImport' && event.target.id !== 'saveLocally') {
      renderPrompt();
      if (currentMode === 'new') savePersistedNewProject();
    }
  }

  function handleChange(event) {
    if (event.target.id === 'jsonImport') {
      readSelectedFile(event.target);
    } else if (event.target.id === 'saveLocally') {
      setPersistenceEnabled(event.target.checked);
    } else if (event.target.matches('input, select, textarea')) {
      renderPrompt();
      if (currentMode === 'new') savePersistedNewProject();
    }
  }

  function initialize(options) {
    const settings = options || {};
    dependencies = Object.assign(defaultDependencies(settings), settings);
    if (!listenersBound) {
      document.addEventListener('click', handleClick);
      document.getElementById('appForm').addEventListener('input', handleInput);
      document.getElementById('appForm').addEventListener('change', handleChange);
      listenersBound = true;
    }
    if (!initialized) {
      setMode('new');
      renderPrompt();
      initialized = true;
    }
    restorePersistedProject();
    return global.PromptApp;
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`無法載入 ${src}`));
      document.head.appendChild(script);
    });
  }

  function loadSmokeTests() {
    if (!isSmokeMode()) return;
    const details = document.createElement('details');
    details.id = 'smokeResults';
    const summary = document.createElement('summary');
    summary.id = 'test-summary';
    summary.textContent = 'Smoke tests 執行中…';
    const results = document.createElement('ol');
    results.id = 'test-results';
    details.append(summary, results);
    document.body.append(details);
    loadScript('tests/test-harness.js')
      .then(() => loadScript('tests/app-smoke.test.js'))
      .then(() => global.runAppSmokeTests())
      .then(() => {
        showStatus('success', `Smoke tests：${summary.textContent}`);
      })
      .catch(error => {
        summary.textContent = `Smoke tests 無法完成：${error.message}`;
        showStatus('error', summary.textContent);
      });
  }

  global.PromptApp = {
    DEFAULTS,
    initialize,
    collectDocument,
    applyDocument,
    resetCurrentMode,
    renderPrompt,
    showStatus,
    copyPrompt,
    downloadPrompt,
    exportJson,
    importJsonText,
    setPersistenceEnabled,
    restorePersistedProject,
    clearPersistedProject
  };

  function start() {
    initialize(isSmokeMode() ? { storage: createMemoryStorageAdapter() } : {});
    loadSmokeTests();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})(window);
