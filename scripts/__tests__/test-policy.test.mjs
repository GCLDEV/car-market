import test from 'node:test';
import assert from 'node:assert/strict';
import {
  coverageOnChangedLines,
  evaluateTargets,
  expectedTestPaths,
  isProductionFile,
  matchesGlob,
  parseDiffChangedLines,
  parseLcov,
  parseNameStatusZ,
  selectTargetFiles,
  validatePolicy,
} from '../lib/test-policy.mjs';

const policy = validatePolicy({
  include: ['src/features/**/*.{ts,tsx}', 'src/shared/**/*.{ts,tsx}'],
  exclude: [
    { glob: 'src/**/types/**', reason: 'tipos' },
    { glob: 'src/**/index.ts', reason: 'barrel' },
    { glob: 'src/app/**', reason: 'rotas' },
    { glob: 'src/shared/components/ui/**', reason: 'gerado' },
  ],
  thresholds: { lines: 80, functions: 80, statements: 80, branches: 70 },
  testSuffixes: ['.test.ts', '.test.tsx', '.spec.ts', '.spec.tsx'],
});

test('glob casa caminhos aninhados, raiz e chaves', () => {
  assert.equal(matchesGlob('src/features/a/b.ts', 'src/features/**'), true);
  assert.equal(matchesGlob('a.test.ts', '**/*.test.ts'), true);
  assert.equal(matchesGlob('src/x/a.tsx', 'src/**/*.{ts,tsx}'), true);
  assert.equal(matchesGlob('src/x/a.js', 'src/**/*.{ts,tsx}'), false);
});

test('glob lida com espaços e caracteres especiais', () => {
  assert.equal(
    matchesGlob('src/features/car model/useCar (filtro).ts', 'src/features/**'),
    true,
  );
  assert.equal(
    matchesGlob('src/features/car model/a[1].ts', 'src/features/[a]/**'),
    false,
  );
});

test('parseNameStatusZ lê adições, modificações e renomes', () => {
  const output = [
    'A',
    'src/features/a.ts',
    'M',
    'src/shared/b.ts',
    'D',
    'src/old.ts',
    'R100',
    'src/old-name.ts',
    'src/new-name.ts',
  ].join('\0');

  assert.deepEqual(parseNameStatusZ(`${output}\0`), [
    { status: 'A', path: 'src/features/a.ts' },
    { status: 'M', path: 'src/shared/b.ts' },
    { status: 'D', path: 'src/old.ts' },
    {
      status: 'R',
      path: 'src/new-name.ts',
      oldPath: 'src/old-name.ts',
    },
  ]);
});

test('expectedTestPaths gera vizinho e __tests__ para ts e tsx', () => {
  assert.deepEqual(
    expectedTestPaths('src/features/cars/useCars.ts', policy.testSuffixes),
    [
      'src/features/cars/useCars.test.ts',
      'src/features/cars/__tests__/useCars.test.ts',
      'src/features/cars/useCars.test.tsx',
      'src/features/cars/__tests__/useCars.test.tsx',
      'src/features/cars/useCars.spec.ts',
      'src/features/cars/__tests__/useCars.spec.ts',
      'src/features/cars/useCars.spec.tsx',
      'src/features/cars/__tests__/useCars.spec.tsx',
    ],
  );
});

test('isProductionFile aplica include/exclude', () => {
  assert.equal(isProductionFile('src/features/cars/a.ts', policy), true);
  assert.equal(isProductionFile('src/app/index.tsx', policy), false);
  assert.equal(isProductionFile('src/features/cars/types/a.ts', policy), false);
  assert.equal(isProductionFile('src/features/cars/index.ts', policy), false);
  assert.equal(isProductionFile('src/features/cars/a.test.ts', policy), false);
  assert.equal(
    isProductionFile('src/shared/components/ui/box/index.tsx', policy),
    false,
  );
});

test('selectTargetFiles ignora deletados, renomes e whitespace', () => {
  const changes = [
    { status: 'A', path: 'src/features/a.ts' },
    { status: 'M', path: 'src/features/b.ts' },
    { status: 'D', path: 'src/features/c.ts' },
    { status: 'R', path: 'src/features/d.ts' },
    { status: 'M', path: 'src/features/format-only.ts' },
    { status: 'M', path: 'src/app/route.tsx' },
  ];

  const targets = selectTargetFiles(changes, policy, {
    whitespaceOnly: ['src/features/format-only.ts'],
  });

  assert.deepEqual(
    targets.map((target) => target.path),
    ['src/features/a.ts', 'src/features/b.ts'],
  );
});

test('arquivo novo passa quando o teste foi adicionado no mesmo diff', () => {
  const changes = [
    { status: 'A', path: 'src/features/cars/useCar.ts' },
    { status: 'A', path: 'src/features/cars/useCar.test.ts' },
  ];

  const result = evaluateTargets({
    changes,
    policy,
    exists: () => false,
    relatedTests: () => [],
  });

  assert.equal(result.failures.length, 0);
});

test('arquivo novo falha sem teste no mesmo diff', () => {
  const changes = [{ status: 'A', path: 'src/features/cars/useCar.ts' }];

  const result = evaluateTargets({
    changes,
    policy,
    exists: () => true,
    relatedTests: () => ['src/features/cars/other.test.ts'],
  });

  assert.equal(result.failures.length, 1);
  assert.equal(
    result.failures[0].expectedTest,
    'src/features/cars/useCar.test.ts',
  );
});

test('arquivo modificado passa com teste existente', () => {
  const changes = [{ status: 'M', path: 'src/features/cars/useCar.ts' }];

  const result = evaluateTargets({
    changes,
    policy,
    exists: (file) => file === 'src/features/cars/useCar.test.ts',
    relatedTests: () => [],
  });

  assert.equal(result.failures.length, 0);
});

test('arquivo modificado passa com teste relacionado de nome diferente', () => {
  const changes = [{ status: 'M', path: 'src/features/cars/useCar.ts' }];

  const result = evaluateTargets({
    changes,
    policy,
    exists: () => false,
    relatedTests: () => ['src/features/cars/components/SearchScreen.test.tsx'],
  });

  assert.equal(result.failures.length, 0);
});

test('arquivo modificado falha sem teste existente ou relacionado', () => {
  const changes = [{ status: 'M', path: 'src/features/cars/useCar.ts' }];

  const result = evaluateTargets({
    changes,
    policy,
    exists: () => false,
    relatedTests: () => [],
  });

  assert.equal(result.failures.length, 1);
});

test('validatePolicy rejeita política incompleta', () => {
  assert.throws(() => validatePolicy({ include: [], exclude: [] }), /include/);
  assert.throws(
    () =>
      validatePolicy({
        include: ['src/**'],
        exclude: [],
        thresholds: { lines: 1 },
      }),
    /functions/,
  );
});

test('parseDiffChangedLines extrai apenas linhas adicionadas no HEAD', () => {
  const diff = [
    '@@ -1,2 +1,3 @@',
    ' a',
    '+b',
    ' c',
    '@@ -10,0 +11,2 @@',
    '+x',
    '+y',
    '@@ -20,2 +22,0 @@',
    '-z',
  ].join('\n');

  assert.deepEqual(parseDiffChangedLines(diff), [1, 2, 3, 11, 12]);
});

test('parseLcov lê linhas, branches e funções', () => {
  const lcov = [
    'SF:src/features/a.ts',
    'FN:1,fnA',
    'FNDA:3,fnA',
    'DA:1,3',
    'DA:2,0',
    'BRDA:2,0,0,1',
    'BRDA:2,0,1,0',
    'end_of_record',
  ].join('\n');

  const records = parseLcov(lcov);
  const entry = records.get('src/features/a.ts');

  assert.deepEqual([...entry.lines.entries()], [
    [1, 3],
    [2, 0],
  ]);
  assert.equal(entry.functions.get('fnA').hits, 3);
  assert.equal(entry.branches.length, 2);
});

test('coverageOnChangedLines calcula só as linhas alteradas', () => {
  const entry = {
    lines: new Map([
      [1, 1],
      [2, 0],
      [3, 5],
    ]),
    branches: [
      { line: 2, taken: 1 },
      { line: 2, taken: 0 },
      { line: 3, taken: 1 },
    ],
    functions: new Map([
      ['fnA', { line: 1, hits: 1 }],
      ['fnB', { line: 3, hits: 0 }],
    ]),
  };

  const coverage = coverageOnChangedLines(entry, [2, 3]);

  assert.deepEqual(coverage.lines, { covered: 1, total: 2, pct: 50 });
  assert.deepEqual(coverage.branches, { covered: 2, total: 3, pct: 66.67 });
  assert.deepEqual(coverage.functions, { covered: 0, total: 1, pct: 0 });
});

test('coverageOnChangedLines considera 100% quando não há métrica alterada', () => {
  const coverage = coverageOnChangedLines(
    { lines: new Map(), branches: [], functions: new Map() },
    [10, 11],
  );

  assert.equal(coverage.lines.pct, 100);
  assert.equal(coverage.branches.pct, 100);
  assert.equal(coverage.functions.pct, 100);
});
