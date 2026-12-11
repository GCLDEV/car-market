#!/usr/bin/env node
import path from 'node:path';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  collectTargets,
  coverageOnChangedLines,
  getChangedLines,
  jestBinPath,
  listRelatedTests,
  loadPolicy,
  parseLcov,
} from './lib/test-policy.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const baseArg = process.argv
  .find((argument) => argument.startsWith('--base='))
  ?.slice('--base='.length);
const worktree = process.argv.includes('--worktree');

const policy = loadPolicy(rootDir);
const collected = await collectTargets({
  cwd: rootDir,
  policy,
  baseOverride: baseArg,
  worktree,
});

console.log(`\n📊 Cobertura por linha alterada — base: ${collected.baseLabel}`);
if (collected.formattingOnly.length > 0) {
  console.log(`↷ Ignorados por formatação (Prettier): ${collected.formattingOnly.length}`);
}

if (collected.files.length === 0) {
  console.log('✅ Nenhum arquivo de produção novo/alterado. Nada a medir.');
  process.exit(0);
}

const relatedTests = listRelatedTests({
  cwd: rootDir,
  rootDir,
  files: collected.files,
});

if (relatedTests.length === 0) {
  console.error('❌ Nenhum teste relacionado encontrado para os arquivos alterados.');
  console.error('   Crie testes que importem esses arquivos e rode novamente.');
  process.exit(1);
}

const args = [
  jestBinPath(rootDir),
  '--ci',
  '--runInBand',
  '--forceExit',
  '--coverage',
  '--coverageReporters=lcov',
  '--coverageReporters=json-summary',
  '--findRelatedTests',
  ...collected.files,
  ...collected.files.map((file) => `--collectCoverageFrom=${file}`),
  '--coverageThreshold={"global":{"lines":0,"statements":0,"functions":0,"branches":0}}',
];

console.log(`🧪 Rodando ${relatedTests.length} teste(s) relacionado(s)...\n`);
const jest = spawnSync(process.execPath, args, {
  cwd: rootDir,
  stdio: 'inherit',
});

const lcovPath = path.join(rootDir, 'coverage', 'lcov.info');
if (!fs.existsSync(lcovPath)) {
  console.error('\n❌ coverage/lcov.info não foi gerado. O Jest falhou antes da cobertura.');
  process.exit(1);
}

const records = parseLcov(fs.readFileSync(lcovPath, 'utf8'));
const rows = [];
const failures = [];
const missing = [];

for (const file of collected.files) {
  const changedLines = getChangedLines({
    cwd: rootDir,
    baseSha: collected.baseSha,
    filePath: file,
    worktree,
  });
  const entry = records.get(file);
  if (!entry) {
    missing.push(file);
    rows.push({ file, coverage: null, changedLines: changedLines.length });
    continue;
  }

  const coverage = coverageOnChangedLines(entry, changedLines);
  rows.push({ file, coverage, changedLines: changedLines.length });

  for (const metric of ['lines', 'branches', 'functions', 'statements']) {
    const limit = policy.thresholds[metric];
    if (coverage[metric].pct < limit) {
      failures.push({
        file,
        metric,
        pct: coverage[metric].pct,
        covered: coverage[metric].covered,
        total: coverage[metric].total,
        limit,
      });
    }
  }
}

const markdown = [
  '## Cobertura por linha alterada',
  '',
  '| Arquivo | Linhas alteradas | Lines | Branches | Functions | Statements |',
  '| --- | ---: | ---: | ---: | ---: | ---: |',
  ...rows.map(({ file, coverage, changedLines }) =>
    coverage
      ? `| \`${file}\` | ${changedLines} | ${coverage.lines.pct}% | ${coverage.branches.pct}% | ${coverage.functions.pct}% | ${coverage.statements.pct}% |`
      : `| \`${file}\` | ${changedLines} | — | — | — | — |`,
  ),
  '',
  `Limites (linhas alteradas): lines ${policy.thresholds.lines}% • branches ${policy.thresholds.branches}% • functions ${policy.thresholds.functions}% • statements ${policy.thresholds.statements}%`,
  '',
];

const reportPath = path.join(rootDir, 'coverage', 'changed-coverage-summary.md');
fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, `${markdown.join('\n')}\n`);

if (missing.length > 0) {
  console.error('\n❌ Sem dados de cobertura para:');
  for (const file of missing) console.error(`- ${file}`);
}

if (failures.length > 0) {
  console.error('\n❌ Cobertura insuficiente nas linhas alteradas:');
  for (const failure of failures) {
    console.error(
      `- ${failure.file} [${failure.metric}] ${failure.pct}% (${failure.covered}/${failure.total}); mínimo ${failure.limit}%`,
    );
  }
}

if (jest.status !== 0 || missing.length > 0 || failures.length > 0) {
  console.error(`\n❌ Gate de cobertura falhou. Relatório: ${path.relative(rootDir, reportPath)}`);
  process.exit(1);
}

console.log(
  `\n✅ Cobertura das linhas alteradas dentro dos limites (${collected.files.length} arquivo(s)).`,
);
console.log(`📄 Resumo: ${path.relative(rootDir, reportPath)}`);
