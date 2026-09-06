(function (global) {
  'use strict';

  const SCHEMA_VERSION = 1;
  const STORAGE_KEY = 'my-prompt-tool:v3:project';
  const SAFE_PROJECT_FIELDS = Object.freeze([
    'toolName', 'toolEnName', 'toolType', 'targetUsers', 'environment', 'deployScale',
    'purpose', 'osEnv', 'psVersion', 'guiTech', 'adminPrivilege', 'runtimeThirdParty',
    'packagingTool', 'features', 'queryTargets', 'actionTypes', 'outputResults',
    'guiLayout', 'guiPresentation', 'exportFormats', 'riskAssessment',
    'mitreIntelligence', 'specialConstraints'
  ]);
  const DEBUG_FIELDS = Object.freeze([
    'fileScope', 'regression', 'errorDesc', 'expected', 'actual', 'attempted',
    'codeSnippet', 'fixScope', 'severity', 'acceptance'
  ]);
  const FORM_FIELDS = Object.freeze(SAFE_PROJECT_FIELDS.concat(DEBUG_FIELDS));
  const DOCUMENT_FIELDS = Object.freeze([
    'schemaVersion', 'generatorVersion', 'createdAt', 'targetModel', 'mode', 'formData'
  ]);

  function hasOwn(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function copyFormData(source, allowedFields) {
    const data = isObject(source) ? source : {};
    const copy = {};

    Object.keys(data).forEach(key => {
      if (!allowedFields.includes(key)) return;
      copy[key] = Array.isArray(data[key]) ? data[key].slice() : data[key];
    });
    return copy;
  }

  function createExportDocument(input, now) {
    const document = isObject(input) ? input : {};
    const getTimestamp = typeof now === 'function'
      ? now
      : () => new Date().toISOString();

    return {
      schemaVersion: SCHEMA_VERSION,
      generatorVersion: global.PromptEngine.GENERATOR_VERSION,
      createdAt: getTimestamp(),
      targetModel: document.targetModel,
      mode: document.mode,
      formData: copyFormData(document.formData, FORM_FIELDS)
    };
  }

  function failure(error) {
    return { ok: false, document: null, warnings: [], error };
  }

  function parseImport(text) {
    let source;
    try {
      source = JSON.parse(text);
    } catch (error) {
      return failure('JSON 格式無效。');
    }

    if (!isObject(source)) return failure('匯入內容必須是 JSON 物件。');
    if (!Number.isInteger(source.schemaVersion)) {
      return failure('schemaVersion 必須是整數。');
    }
    if (source.schemaVersion > SCHEMA_VERSION) {
      return failure('此檔案使用較新版本的 schema，目前無法匯入。');
    }
    if (source.schemaVersion !== SCHEMA_VERSION) {
      return failure(`不支援 schemaVersion ${source.schemaVersion}。`);
    }

    const warnings = [];
    Object.keys(source).forEach(key => {
      if (!DOCUMENT_FIELDS.includes(key)) warnings.push(`忽略未知欄位：${key}`);
    });

    if (hasOwn(source, 'generatorVersion') && typeof source.generatorVersion !== 'string') {
      return failure('generatorVersion 必須是字串。');
    }
    if (hasOwn(source, 'createdAt') && typeof source.createdAt !== 'string') {
      return failure('createdAt 必須是字串。');
    }
    if (hasOwn(source, 'targetModel') &&
        !global.PromptEngine.TARGET_MODELS.includes(source.targetModel)) {
      return failure('targetModel 必須是 generic、chatgpt、claude 或 gemini。');
    }
    if (hasOwn(source, 'mode') && source.mode !== 'new' && source.mode !== 'debug') {
      return failure('mode 必須是 new 或 debug。');
    }
    if (hasOwn(source, 'formData') && !isObject(source.formData)) {
      return failure('formData 必須是物件。');
    }

    const formData = isObject(source.formData) ? source.formData : {};
    const cleanFormData = {};
    for (const key of Object.keys(formData)) {
      if (!FORM_FIELDS.includes(key)) {
        warnings.push(`忽略未知表單欄位：${key}`);
        continue;
      }
      if (key === 'features') {
        if (!Array.isArray(formData.features) ||
            !formData.features.every(value => typeof value === 'string')) {
          return failure('features 必須是字串陣列。');
        }
        cleanFormData.features = formData.features.slice();
        continue;
      }
      if (typeof formData[key] !== 'string') {
        return failure(`${key} 必須是字串。`);
      }
      cleanFormData[key] = formData[key];
    }

    const document = { schemaVersion: SCHEMA_VERSION };
    Object.keys(source).forEach(key => {
      if (['generatorVersion', 'createdAt', 'targetModel', 'mode'].includes(key)) {
        document[key] = source[key];
      }
    });
    document.formData = cleanFormData;

    return { ok: true, document, warnings, error: '' };
  }

  function createPersistableProject(input) {
    const document = isObject(input) ? input : {};
    return {
      schemaVersion: SCHEMA_VERSION,
      generatorVersion: global.PromptEngine.GENERATOR_VERSION,
      mode: document.mode,
      targetModel: document.targetModel,
      formData: copyFormData(document.formData, SAFE_PROJECT_FIELDS)
    };
  }

  function errorMessage(error) {
    return error && error.message ? error.message : String(error);
  }

  function saveProject(adapter, input) {
    try {
      adapter.setItem(STORAGE_KEY, JSON.stringify(createPersistableProject(input)));
      return { ok: true };
    } catch (error) {
      return { ok: false, error: errorMessage(error) };
    }
  }

  function loadProject(adapter) {
    try {
      const text = adapter.getItem(STORAGE_KEY);
      if (text === null) {
        return { ok: true, document: null, warnings: [], error: '' };
      }
      return parseImport(text);
    } catch (error) {
      return { ok: false, error: errorMessage(error) };
    }
  }

  function clearProject(adapter) {
    try {
      adapter.removeItem(STORAGE_KEY);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: errorMessage(error) };
    }
  }

  global.PromptStorage = {
    SCHEMA_VERSION,
    STORAGE_KEY,
    createExportDocument,
    parseImport,
    createPersistableProject,
    saveProject,
    loadProject,
    clearProject
  };
})(window);
