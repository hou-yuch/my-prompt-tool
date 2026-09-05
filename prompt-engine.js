(function (global) {
  'use strict';

  const GENERATOR_VERSION = '3.0.0';
  const TARGET_MODELS = Object.freeze(['generic', 'chatgpt', 'claude', 'gemini']);

  function clean(value) {
    return typeof value === 'string' ? value.trim() : '';
  }

  function cleanFeatures(values) {
    return Array.isArray(values) ? values.map(clean).filter(Boolean) : [];
  }

  function normalizeDocument(input) {
    const data = input && input.formData ? input.formData : {};

    return {
      mode: clean(input && input.mode),
      targetModel: clean(input && input.targetModel),
      formData: {
        toolName: clean(data.toolName),
        purpose: clean(data.purpose),
        features: cleanFeatures(data.features)
      }
    };
  }

  function formatFeatures(values) {
    return cleanFeatures(values).map((value, index) => `${index + 1}. ${value}`).join('\n');
  }

  function validateDocument(input) {
    const data = input && input.formData ? input.formData : {};
    const errors = [];

    if (!TARGET_MODELS.includes(input && input.targetModel)) {
      errors.push({ field: 'targetModel', message: '請選擇目標 AI。' });
    }
    if (!clean(data.toolName)) {
      errors.push({ field: 'toolName', message: '請輸入工具名稱。' });
    }
    if (!clean(data.purpose)) {
      errors.push({ field: 'purpose', message: '請輸入主要用途。' });
    }
    if (cleanFeatures(data.features).length === 0) {
      errors.push({ field: 'features', message: '請至少輸入一項核心功能。' });
    }

    return { valid: errors.length === 0, errors };
  }

  global.PromptEngine = {
    GENERATOR_VERSION,
    TARGET_MODELS,
    cleanFeatures,
    normalizeDocument,
    formatFeatures,
    validateDocument
  };
})(window);
