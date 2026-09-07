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
    global.TestHarness.run();
  };
})(window);
