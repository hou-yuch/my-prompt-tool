(function (global) {
  'use strict';

  const tests = [];

  function test(name, fn) {
    tests.push({ name, fn });
  }

  function assertEqual(actual, expected) {
    if (actual !== expected) {
      throw new Error(`Expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}.`);
    }
  }

  function assertIncludes(actual, expected) {
    if (!actual.includes(expected)) {
      throw new Error(`Expected ${JSON.stringify(actual)} to include ${JSON.stringify(expected)}.`);
    }
  }

  function assertDeepEqual(actual, expected) {
    const actualJson = JSON.stringify(actual);
    const expectedJson = JSON.stringify(expected);
    if (actualJson !== expectedJson) {
      throw new Error(`Expected ${expectedJson}, received ${actualJson}.`);
    }
  }

  function run() {
    const results = document.getElementById('test-results');
    const summary = document.getElementById('test-summary');
    let passed = 0;
    let failed = 0;

    tests.forEach(({ name, fn }) => {
      const item = document.createElement('li');
      try {
        fn();
        passed += 1;
        item.textContent = `PASS: ${name}`;
      } catch (error) {
        failed += 1;
        item.textContent = `FAIL: ${name} — ${error.message}`;
      }
      results.appendChild(item);
    });

    summary.textContent = `${passed} passed, ${failed} failed`;
  }

  global.TestHarness = { test, assertEqual, assertIncludes, assertDeepEqual, run };
  global.test = test;
  global.assertEqual = assertEqual;
  global.assertIncludes = assertIncludes;
  global.assertDeepEqual = assertDeepEqual;
})(window);
