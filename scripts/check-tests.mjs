#!/usr/bin/env node
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  collectTargets,
  evaluateTargets,
  listRelatedTests,
  loadPolicy,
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

console.log(`\n🔎 Gate de testes — base: ${collected.baseLabel}`);
if (collected.whitespaceOnly.length > 0) {
  console.log(`↷ Ignorados por whitespace: ${collected.whitespaceOnly.length}`);
}
if (collected.formattingOnly.length > 0) {
  console.log(`↷ Ignorados por formatação (Prettier): ${collected.formattingOnly.length}`);
}

if (collected.files.length === 0) {
  console.log('✅ Nenhum arquivo de produção novo/alterado. Gate dispensado.');
  process.exit(0);
}

console.log(`📁 Arquivos de produção para verificar: ${collected.files.length}\n`);

const relatedCache = new Map();
function relatedTests(filePath) {
  if (!relatedCache.has(filePath)) {
    relatedCache.set(
      filePath,
      listRelatedTests({
        cwd: rootDir,
        rootDir,
        files: [filePath],
      }),
    );
  }
  return relatedCache.get(filePath);
}

const result = evaluateTargets({
  changes: collected.changes,
  policy,
  ignoredFiles: [...collected.whitespaceOnly, ...collected.formattingOnly],
  exists: (relativePath) => fs.existsSync(path.join(rootDir, relativePath)),
  relatedTests,
});

if (result.failures.length > 0) {
  console.error('❌ Gate de testes falhou:\n');
  for (const failure of result.failures) {
    const action =
      failure.status === 'A'
        ? 'Arquivo novo sem teste no mesmo diff.'
        : 'Arquivo alterado sem teste correspondente ou relacionado.';
    console.error(`- ${failure.path}`);
    console.error(`  ${action}`);
    console.error(`  Crie ${failure.expectedTest} (ou um teste que importe este arquivo).\n`);
  }
  console.error(`Total: ${result.failures.length} arquivo(s) sem cobertura de teste.`);
  process.exit(1);
}

console.log(`✅ ${result.targets.length} arquivo(s) de produção com teste correspondente.`);
