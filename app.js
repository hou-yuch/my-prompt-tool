(function () {
  'use strict';

  // Task 4 bootstrap only; the application controller is added in Task 5.
  if (new URLSearchParams(window.location.search).get('smoke') !== '1') return;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`無法載入 ${src}`));
      document.head.appendChild(script);
    });
  }

  const details = document.createElement('details');
  details.id = 'smokeResults';
  const summary = document.createElement('summary');
  summary.id = 'test-summary';
  summary.textContent = 'Smoke tests 執行中…';
  const results = document.createElement('ol');
  results.id = 'test-results';
  details.append(summary, results);
  document.body.appendChild(details);

  loadScript('tests/test-harness.js')
    .then(() => loadScript('tests/app-smoke.test.js'))
    .then(() => {
      window.runAppSmokeTests();
      const status = document.getElementById('statusRegion');
      if (status) status.textContent = `Smoke tests：${summary.textContent}`;
    })
    .catch(error => {
      summary.textContent = `Smoke tests 無法完成：${error.message}`;
      const status = document.getElementById('statusRegion');
      if (status) status.textContent = summary.textContent;
    });
})();
