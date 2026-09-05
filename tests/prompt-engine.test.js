test('rejects missing required project fields', () => {
  const result = PromptEngine.validateDocument({
    mode: 'new', targetModel: '', formData: { toolName: '', purpose: '', features: [] }
  });

  assertEqual(result.valid, false);
  assertDeepEqual(result.errors.map(error => error.field),
    ['targetModel', 'toolName', 'purpose', 'features']);
});

test('numbers only non-empty features', () => {
  assertEqual(PromptEngine.formatFeatures(['first', ' ', 'third']),
    '1. first\n2. third');
});

test('creates a clean document copy from whitespace-padded project values', () => {
  const source = {
    mode: ' debug ',
    targetModel: ' claude ',
    formData: {
      toolName: ' Endpoint Analyzer ',
      purpose: ' Review security signals ',
      features: [' Collect events ', ' ', ' Export report ']
    }
  };

  assertDeepEqual(PromptEngine.normalizeDocument(source), {
    mode: 'debug',
    targetModel: 'claude',
    formData: {
      toolName: 'Endpoint Analyzer',
      purpose: 'Review security signals',
      features: ['Collect events', 'Export report']
    }
  });
  assertEqual(source.formData.toolName, ' Endpoint Analyzer ');
});
