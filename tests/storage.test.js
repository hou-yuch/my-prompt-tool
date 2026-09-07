const sampleDocument = {
  mode: 'new',
  targetModel: 'gemini',
  formData: {
    toolName: '事件檢視器',
    purpose: '整理事件',
    features: ['查詢', '匯出'],
    packagingTool: 'none'
  }
};

function createFakeStorage(initialValues) {
  const values = Object.assign({}, initialValues);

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

test('exports and round-trips a schema version 1 document', () => {
  const exported = PromptStorage.createExportDocument(
    sampleDocument,
    () => '2026-09-05T00:00:00.000Z'
  );
  const parsed = PromptStorage.parseImport(JSON.stringify(exported));

  assertDeepEqual(exported, {
    schemaVersion: 1,
    generatorVersion: '3.0.0',
    createdAt: '2026-09-05T00:00:00.000Z',
    targetModel: 'gemini',
    mode: 'new',
    formData: {
      toolName: '事件檢視器',
      purpose: '整理事件',
      features: ['查詢', '匯出'],
      packagingTool: 'none'
    }
  });
  assertEqual(parsed.ok, true);
  assertDeepEqual(parsed.document, exported);
});

test('explicit JSON export preserves debug evidence in a new copy', () => {
  const input = {
    mode: 'debug',
    targetModel: 'claude',
    formData: {
      toolName: '分析器',
      features: ['追蹤'],
      errorDesc: '錯誤內容',
      codeSnippet: 'Write-Host test',
      attempted: '重新啟動'
    }
  };
  const exported = PromptStorage.createExportDocument(
    input,
    () => '2026-09-05T01:00:00.000Z'
  );

  assertEqual(exported.formData.errorDesc, '錯誤內容');
  assertEqual(exported.formData.codeSnippet, 'Write-Host test');
  assertEqual(exported.formData.attempted, '重新啟動');
  assertEqual(exported.formData === input.formData, false);
  assertEqual(exported.formData.features === input.formData.features, false);
});

test('persistence allowlists general project fields and excludes debug evidence', () => {
  const safe = PromptStorage.createPersistableProject({
    mode: 'debug',
    targetModel: 'chatgpt',
    formData: {
      toolName: 'A',
      purpose: '一般設定',
      features: ['保留'],
      errorDesc: 'secret-error',
      codeSnippet: 'secret-code',
      attempted: 'secret-attempt',
      unexpected: 'secret-unknown'
    }
  });

  assertDeepEqual(safe, {
    schemaVersion: 1,
    generatorVersion: '3.0.0',
    mode: 'debug',
    targetModel: 'chatgpt',
    formData: {
      toolName: 'A',
      purpose: '一般設定',
      features: ['保留']
    }
  });
  assertEqual(JSON.stringify(safe).includes('secret'), false);
});

test('parseImport ignores unknown fields with warnings and does not change its source text', () => {
  const text = JSON.stringify({
    schemaVersion: 1,
    generatorVersion: '3.0.0',
    createdAt: '2026-09-05T00:00:00.000Z',
    targetModel: 'generic',
    mode: 'new',
    extraTop: 'ignored',
    formData: {
      toolName: 'A',
      features: ['one'],
      extraForm: 'ignored'
    }
  });
  const parsed = PromptStorage.parseImport(text);

  assertEqual(parsed.ok, true);
  assertEqual(parsed.document.extraTop, undefined);
  assertEqual(parsed.document.formData.extraForm, undefined);
  assertIncludes(parsed.warnings.join('\n'), 'extraTop');
  assertIncludes(parsed.warnings.join('\n'), 'extraForm');
  assertEqual(text.includes('extraTop'), true);
});

test('parseImport treats imported strings as inert data', () => {
  window.storageImportExecuted = false;
  const text = JSON.stringify({
    schemaVersion: 1,
    generatorVersion: '3.0.0',
    createdAt: '2026-09-05T00:00:00.000Z',
    targetModel: 'generic',
    mode: 'debug',
    formData: {
      codeSnippet: '<img src=x onerror="window.storageImportExecuted=true">'
    }
  });
  const parsed = PromptStorage.parseImport(text);

  assertEqual(parsed.ok, true);
  assertEqual(parsed.document.formData.codeSnippet,
    '<img src=x onerror="window.storageImportExecuted=true">');
  assertEqual(window.storageImportExecuted, false);
});

test('parseImport rejects future schemas', () => {
  const parsed = PromptStorage.parseImport('{"schemaVersion":99,"formData":{}}');

  assertEqual(parsed.ok, false);
  assertIncludes(parsed.error, '較新版本');
});

test('parseImport rejects version 0 without inventing a migration', () => {
  const parsed = PromptStorage.parseImport('{"schemaVersion":0,"formData":{}}');

  assertEqual(parsed.ok, false);
  assertEqual(parsed.error, '不支援 schemaVersion 0。');
});

test('parseImport rejects malformed JSON and non-object roots', () => {
  const malformed = PromptStorage.parseImport('{bad');
  const arrayRoot = PromptStorage.parseImport('[]');

  assertEqual(malformed.ok, false);
  assertIncludes(malformed.error, 'JSON');
  assertEqual(arrayRoot.ok, false);
  assertIncludes(arrayRoot.error, '物件');
});

test('parseImport rejects every supplied known field with a wrong type', () => {
  const cases = [
    ['schemaVersion', { schemaVersion: '1', formData: {} }],
    ['schemaVersion', { schemaVersion: 1.5, formData: {} }],
    ['generatorVersion', { schemaVersion: 1, generatorVersion: 3, formData: {} }],
    ['createdAt', { schemaVersion: 1, createdAt: 123, formData: {} }],
    ['targetModel', { schemaVersion: 1, targetModel: 'other', formData: {} }],
    ['mode', { schemaVersion: 1, mode: 'other', formData: {} }],
    ['formData', { schemaVersion: 1, formData: [] }],
    ['toolName', { schemaVersion: 1, formData: { toolName: 7 } }],
    ['features', { schemaVersion: 1, formData: { features: 'one' } }],
    ['features', { schemaVersion: 1, formData: { features: ['one', 2] } }]
  ];

  cases.forEach(([field, value]) => {
    const parsed = PromptStorage.parseImport(JSON.stringify(value));
    assertEqual(parsed.ok, false);
    assertIncludes(parsed.error, field);
  });
});

test('saveProject and loadProject round-trip through a real storage adapter', () => {
  const adapter = createFakeStorage();
  const saved = PromptStorage.saveProject(adapter, sampleDocument);
  const loaded = PromptStorage.loadProject(adapter);

  assertEqual(saved.ok, true);
  assertEqual(loaded.ok, true);
  assertDeepEqual(loaded.document, {
    schemaVersion: 1,
    generatorVersion: '3.0.0',
    mode: 'new',
    targetModel: 'gemini',
    formData: {
      toolName: '事件檢視器',
      purpose: '整理事件',
      features: ['查詢', '匯出'],
      packagingTool: 'none'
    }
  });
});

test('loadProject returns an empty success when no project is stored', () => {
  const loaded = PromptStorage.loadProject(createFakeStorage());

  assertEqual(loaded.ok, true);
  assertEqual(loaded.document, null);
  assertDeepEqual(loaded.warnings, []);
});

test('clearProject removes the stored project', () => {
  const adapter = createFakeStorage();
  PromptStorage.saveProject(adapter, sampleDocument);
  const cleared = PromptStorage.clearProject(adapter);
  const loaded = PromptStorage.loadProject(adapter);

  assertEqual(cleared.ok, true);
  assertEqual(loaded.ok, true);
  assertEqual(loaded.document, null);
});

test('adapter exceptions become error results instead of escaping', () => {
  const message = 'storage denied';
  const saveResult = PromptStorage.saveProject({
    setItem() { throw new Error(message); }
  }, sampleDocument);
  const loadResult = PromptStorage.loadProject({
    getItem() { throw new Error(message); }
  });
  const clearResult = PromptStorage.clearProject({
    removeItem() { throw new Error(message); }
  });

  [saveResult, loadResult, clearResult].forEach(result => {
    assertEqual(result.ok, false);
    assertIncludes(result.error, message);
  });
});
