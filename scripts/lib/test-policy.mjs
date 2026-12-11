import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import prettier from 'prettier';

export const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904';

export function normalizePath(filePath) {
  return filePath.replace(/\\/g, '/').replace(/^\.\//, '');
}

function escapeRegex(char) {
  return char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function expandBraces(pattern) {
  const start = pattern.indexOf('{');
  if (start === -1) return [pattern];
  const end = pattern.indexOf('}', start);
  if (end === -1) return [pattern];
  const before = pattern.slice(0, start);
  const options = pattern.slice(start + 1, end).split(',');
  const after = pattern.slice(end + 1);
  return options.flatMap((option) => expandBraces(`${before}${option}${after}`));
}

export function globToRegExp(glob) {
  const normalized = normalizePath(glob);
  let source = '^';

  for (let index = 0; index < normalized.length; index += 1) {
    const char = normalized[index];
    if (char === '*') {
      if (normalized[index + 1] === '*') {
        if (normalized[index + 2] === '/') {
          source += '(?:.*/)?';
          index += 2;
        } else {
          source += '.*';
          index += 1;
        }
      } else {
        source += '[^/]*';
      }
    } else if (char === '?') {
      source += '[^/]';
    } else {
      source += escapeRegex(char);
    }
  }

  source += '$';
  return new RegExp(source);
}

export function matchesGlob(filePath, glob) {
  const normalized = normalizePath(filePath);
  return expandBraces(glob).some((pattern) => globToRegExp(pattern).test(normalized));
}

export function matchesAny(filePath, globs) {
  return globs.some((glob) => matchesGlob(filePath, glob));
}

export function getExcludeGlobs(policy) {
  return (policy.exclude ?? []).map((entry) => (typeof entry === 'string' ? entry : entry.glob));
}

export function isTestFile(filePath) {
  const normalized = normalizePath(filePath);
  return normalized.includes('/__tests__/') || /\.(test|spec)\.[jt]sx?$/.test(normalized);
}

export function isProductionFile(filePath, policy) {
  const normalized = normalizePath(filePath);
  if (isTestFile(normalized)) return false;
  if (!matchesAny(normalized, policy.include ?? [])) return false;
  return !matchesAny(normalized, getExcludeGlobs(policy));
}

export function parseNameStatusZ(output) {
  const tokens = output.split('\0').filter((token) => token.length > 0);
  const changes = [];

  for (let index = 0; index < tokens.length;) {
    const status = tokens[index];
    const code = status[0];
    index += 1;

    if (code === 'R' || code === 'C') {
      const oldPath = tokens[index];
      const newPath = tokens[index + 1];
      index += 2;
      changes.push({
        status: code,
        path: normalizePath(newPath ?? oldPath),
        oldPath: normalizePath(oldPath),
      });
      continue;
    }

    const filePath = tokens[index];
    index += 1;
    if (filePath) {
      changes.push({ status: code, path: normalizePath(filePath) });
    }
  }

  return changes;
}

export function expectedTestPaths(filePath, testSuffixes) {
  const normalized = normalizePath(filePath);
  const extension = path.posix.extname(normalized);
  const withoutExtension = normalized.slice(0, -extension.length);
  const directory = path.posix.dirname(normalized);
  const basename = path.posix.basename(withoutExtension);

  const candidates = testSuffixes.flatMap((suffix) => [
    `${withoutExtension}${suffix}`,
    `${directory}/__tests__/${basename}${suffix}`,
  ]);

  return [...new Set(candidates.map(normalizePath))];
}

export function selectTargetFiles(
  changes,
  policy,
  { whitespaceOnly = [], ignoredFiles = [], explicitFiles = null } = {},
) {
  const skipped = new Set([...whitespaceOnly, ...ignoredFiles].map(normalizePath));
  const explicitSet = explicitFiles ? new Set(explicitFiles.map(normalizePath)) : null;

  return changes.filter((change) => {
    if (change.status !== 'A' && change.status !== 'M') return false;
    if (!isProductionFile(change.path, policy)) return false;
    if (skipped.has(change.path)) return false;
    if (explicitSet && !explicitSet.has(change.path)) return false;
    return true;
  });
}

/**
 * Regras:
 * - arquivo novo (A): precisa de um teste esperado adicionado/alterado no mesmo diff;
 * - arquivo modificado (M): teste esperado pode já existir, ou algum teste relacionado
 *   (descoberto pelo Jest) precisa importá-lo.
 */
export function evaluateTargets({ changes, policy, exists, relatedTests, ignoredFiles = [] }) {
  const changedSet = new Set(
    changes
      .filter((change) => change.status === 'A' || change.status === 'M')
      .map((change) => normalizePath(change.path)),
  );
  const changedTests = new Set([...changedSet].filter((filePath) => isTestFile(filePath)));
  const targets = selectTargetFiles(changes, policy, { ignoredFiles });
  const failures = [];

  for (const target of targets) {
    const expected = expectedTestPaths(
      target.path,
      policy.testSuffixes ?? ['.test.ts', '.test.tsx'],
    );

    if (target.status === 'A') {
      const testInDiff = expected.find((candidate) => changedTests.has(candidate));
      if (!testInDiff) {
        failures.push({ ...target, expectedTest: expected[0] });
      }
      continue;
    }

    const hasExistingTest = expected.some(
      (candidate) => exists(candidate) || changedTests.has(candidate),
    );
    if (!hasExistingTest && relatedTests(target.path).length === 0) {
      failures.push({ ...target, expectedTest: expected[0] });
    }
  }

  return { targets, failures };
}

export function validatePolicy(policy) {
  if (!Array.isArray(policy.include) || policy.include.length === 0) {
    throw new Error('test-policy.json: "include" deve ser uma lista não vazia.');
  }
  if (!Array.isArray(policy.exclude)) {
    throw new Error('test-policy.json: "exclude" deve ser uma lista.');
  }
  for (const threshold of ['lines', 'functions', 'statements', 'branches']) {
    if (typeof policy.thresholds?.[threshold] !== 'number') {
      throw new Error(`test-policy.json: thresholds.${threshold} deve ser um número.`);
    }
  }
  return policy;
}

export function loadPolicy(rootDir) {
  const policyPath = path.join(rootDir, 'test-policy.json');
  const raw = fs.readFileSync(policyPath, 'utf8');
  return validatePolicy(JSON.parse(raw));
}

export function runGit(args, { cwd, allowFailure = false } = {}) {
  const result = spawnSync('git', args, {
    cwd,
    encoding: 'utf8',
  });
  if (result.status !== 0 && !allowFailure) {
    throw new Error(`git ${args.join(' ')} falhou:\n${result.stderr || result.stdout}`);
  }
  return result;
}

export function revParse(ref, cwd) {
  const result = runGit(['rev-parse', '--verify', ref], {
    cwd,
    allowFailure: true,
  });
  return result.status === 0 ? result.stdout.trim() : null;
}

export function mergeBase(baseRef, cwd) {
  const result = runGit(['merge-base', baseRef, 'HEAD'], {
    cwd,
    allowFailure: true,
  });
  return result.status === 0 ? result.stdout.trim() : null;
}

export function detectMode(env = process.env) {
  if (env.GITHUB_BASE_REF) return 'ci-pr';
  if (env.GITHUB_ACTIONS && env.GITHUB_REF_NAME === 'main') return 'ci-push';
  return 'local';
}

export function resolveBase({ cwd, mode = detectMode(), env = process.env }) {
  if (mode === 'ci-pr') {
    const baseRef = `origin/${env.GITHUB_BASE_REF}`;
    const baseSha = mergeBase(baseRef, cwd) ?? revParse(baseRef, cwd);
    if (!baseSha) {
      throw new Error(
        `Base "${baseRef}" não encontrada. Rode "git fetch origin ${env.GITHUB_BASE_REF}" e tente novamente.`,
      );
    }
    return { sha: baseSha, label: baseRef };
  }

  if (mode === 'ci-push') {
    let before = null;
    if (env.GITHUB_EVENT_PATH && fs.existsSync(env.GITHUB_EVENT_PATH)) {
      try {
        const event = JSON.parse(fs.readFileSync(env.GITHUB_EVENT_PATH, 'utf8'));
        if (event.before && !/^0+$/.test(event.before)) before = event.before;
      } catch {
        before = null;
      }
    }
    if (before) return { sha: before, label: 'commit anterior (evento)' };

    const previous = revParse('HEAD^', cwd);
    return previous
      ? { sha: previous, label: 'HEAD^' }
      : { sha: EMPTY_TREE, label: 'primeiro commit' };
  }

  const upstream = runGit(['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{upstream}'], {
    cwd,
    allowFailure: true,
  });
  const candidates = [
    upstream.status === 0 ? upstream.stdout.trim() : null,
    'origin/main',
    'origin/master',
    'origin/HEAD',
    'main',
    'master',
  ].filter(Boolean);

  for (const candidate of candidates) {
    const sha = mergeBase(candidate, cwd) ?? revParse(candidate, cwd);
    if (sha) return { sha, label: candidate };
  }

  const previous = revParse('HEAD^', cwd);
  return previous
    ? { sha: previous, label: 'HEAD^' }
    : { sha: EMPTY_TREE, label: 'primeiro commit' };
}

export function getChanges({ cwd, baseSha }) {
  const result = runGit(['diff', '--name-status', '-z', '-M', baseSha, 'HEAD'], {
    cwd,
    allowFailure: true,
  });
  if (result.status !== 0) {
    throw new Error(`Não foi possível comparar com a base (${baseSha}).\n${result.stderr}`);
  }
  return parseNameStatusZ(result.stdout);
}

export function getWorkingTreeChanges({ cwd, baseSha }) {
  const diff = runGit(['diff', '--name-status', '-z', '-M', baseSha], {
    cwd,
    allowFailure: true,
  });
  if (diff.status !== 0) {
    throw new Error(`Não foi possível comparar com a base (${baseSha}).\n${diff.stderr}`);
  }

  const untracked = runGit(['ls-files', '--others', '--exclude-standard', '-z'], {
    cwd,
    allowFailure: true,
  });
  const untrackedChanges = (untracked.stdout ?? '')
    .split('\0')
    .filter(Boolean)
    .map((filePath) => ({ status: 'A', path: normalizePath(filePath) }));

  return [...parseNameStatusZ(diff.stdout), ...untrackedChanges];
}

export function isWhitespaceOnlyChange({ cwd, baseSha, filePath, worktree = false }) {
  const args = ['diff', '-w', '--quiet', baseSha];
  if (!worktree) args.push('HEAD');
  args.push('--', filePath);

  const result = runGit(args, { cwd, allowFailure: true });
  return result.status === 0;
}

function readRevisionFile({ cwd, revision, filePath }) {
  const result = runGit(['show', `${revision}:${filePath}`], {
    cwd,
    allowFailure: true,
  });
  return result.status === 0 ? result.stdout : null;
}

/**
 * Verdadeiro quando o HEAD é exatamente o arquivo da base passado pelo Prettier.
 * Nesse caso a mudança é só formatação e não exige teste/cobertura.
 */
export async function isFormattingOnlyChange({ cwd, baseSha, filePath, worktree = false }) {
  const before = readRevisionFile({ cwd, revision: baseSha, filePath });
  if (before === null) return false;

  const after = worktree
    ? fs.readFileSync(path.join(cwd, filePath), 'utf8')
    : readRevisionFile({ cwd, revision: 'HEAD', filePath });
  if (after === null || before === after) return false;

  const config = await prettier.resolveConfig(path.join(cwd, filePath));
  try {
    const formatted = await prettier.format(before, {
      ...config,
      filepath: filePath,
    });
    return formatted === after;
  } catch {
    return false;
  }
}

export function parseDiffChangedLines(diffText) {
  const lines = new Set();
  const header = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm;
  let match;

  while ((match = header.exec(diffText)) !== null) {
    const start = Number(match[1]);
    const count = match[2] === undefined ? 1 : Number(match[2]);
    for (let line = start; line < start + count; line += 1) {
      lines.add(line);
    }
  }

  return [...lines].sort((a, b) => a - b);
}

export function getChangedLines({ cwd, baseSha, filePath, worktree = false }) {
  const args = ['diff', '-U0', baseSha];
  if (!worktree) args.push('HEAD');
  args.push('--', filePath);
  const result = runGit(args, { cwd, allowFailure: true });
  const lines = result.status === 0 ? parseDiffChangedLines(result.stdout) : [];

  if (lines.length === 0 && worktree) {
    const absolute = path.join(cwd, filePath);
    if (fs.existsSync(absolute)) {
      const content = fs.readFileSync(absolute, 'utf8');
      const total = content.split(/\r?\n/).length;
      return Array.from({ length: total }, (_, index) => index + 1);
    }
  }

  return lines;
}

export function parseLcov(lcovText) {
  const records = new Map();
  let current = null;

  for (const rawLine of lcovText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith('SF:')) {
      current = {
        file: normalizePath(line.slice(3)),
        lines: new Map(),
        branches: [],
        functions: new Map(),
      };
      records.set(current.file, current);
      continue;
    }
    if (!current) continue;
    if (line === 'end_of_record') {
      current = null;
      continue;
    }
    if (line.startsWith('DA:')) {
      const [lineNumber, hits] = line.slice(3).split(',');
      current.lines.set(Number(lineNumber), Number(hits));
      continue;
    }
    if (line.startsWith('BRDA:')) {
      const [lineNumber, , , taken] = line.slice(5).split(',');
      current.branches.push({
        line: Number(lineNumber),
        taken: taken === '-' ? null : Number(taken),
      });
      continue;
    }
    if (line.startsWith('FN:')) {
      const [lineNumber, ...nameParts] = line.slice(3).split(',');
      const name = nameParts.join(',');
      current.functions.set(name, {
        line: Number(lineNumber),
        hits: current.functions.get(name)?.hits ?? 0,
      });
      continue;
    }
    if (line.startsWith('FNDA:')) {
      const [hits, ...nameParts] = line.slice(5).split(',');
      const name = nameParts.join(',');
      const existing = current.functions.get(name);
      current.functions.set(name, {
        line: existing?.line ?? 0,
        hits: Number(hits),
      });
    }
  }

  return records;
}

function percent(covered, total) {
  return total === 0 ? 100 : Number(((covered / total) * 100).toFixed(2));
}

export function coverageOnChangedLines(entry, changedLines) {
  const changed = new Set(changedLines);
  const executableLines = [...entry.lines.entries()].filter(([line]) => changed.has(line));
  const coveredLines = executableLines.filter(([, hits]) => hits > 0);

  const branches = entry.branches.filter(
    (branch) => changed.has(branch.line) && branch.taken !== null,
  );
  const coveredBranches = branches.filter((branch) => branch.taken > 0);

  const functions = [...entry.functions.values()].filter((fn) => changed.has(fn.line));
  const coveredFunctions = functions.filter((fn) => fn.hits > 0);

  return {
    lines: {
      covered: coveredLines.length,
      total: executableLines.length,
      pct: percent(coveredLines.length, executableLines.length),
    },
    statements: {
      covered: coveredLines.length,
      total: executableLines.length,
      pct: percent(coveredLines.length, executableLines.length),
    },
    branches: {
      covered: coveredBranches.length,
      total: branches.length,
      pct: percent(coveredBranches.length, branches.length),
    },
    functions: {
      covered: coveredFunctions.length,
      total: functions.length,
      pct: percent(coveredFunctions.length, functions.length),
    },
  };
}

export async function collectTargets({
  cwd,
  policy,
  mode = detectMode(),
  baseOverride = null,
  worktree = false,
}) {
  const resolved = baseOverride
    ? { sha: revParse(baseOverride, cwd) ?? baseOverride, label: baseOverride }
    : resolveBase({ cwd, mode });
  const changes = worktree
    ? getWorkingTreeChanges({ cwd, baseSha: resolved.sha })
    : getChanges({ cwd, baseSha: resolved.sha });

  const whitespaceOnly = [];
  const formattingOnly = [];
  for (const change of changes.filter(
    (item) => item.status === 'M' && isProductionFile(item.path, policy),
  )) {
    if (
      isWhitespaceOnlyChange({
        cwd,
        baseSha: resolved.sha,
        filePath: change.path,
        worktree,
      })
    ) {
      whitespaceOnly.push(change.path);
      continue;
    }
    if (
      await isFormattingOnlyChange({
        cwd,
        baseSha: resolved.sha,
        filePath: change.path,
        worktree,
      })
    ) {
      formattingOnly.push(change.path);
    }
  }

  return {
    baseSha: resolved.sha,
    baseLabel: resolved.label,
    changes,
    whitespaceOnly,
    formattingOnly,
    files: selectTargetFiles(changes, policy, {
      whitespaceOnly,
      ignoredFiles: formattingOnly,
    }).map((change) => change.path),
  };
}

export function jestBinPath(rootDir) {
  return path.join(rootDir, 'node_modules', 'jest', 'bin', 'jest.js');
}

export function listRelatedTests({ cwd, rootDir, files }) {
  if (files.length === 0) return [];
  const result = spawnSync(
    process.execPath,
    [jestBinPath(rootDir), '--listTests', '--findRelatedTests', ...files, '--runInBand'],
    { cwd, encoding: 'utf8' },
  );

  if (result.status !== 0) return [];
  return result.stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((testPath) => normalizePath(path.relative(cwd, testPath)));
}

export function readCoverageSummary(rootDir) {
  const summaryPath = path.join(rootDir, 'coverage', 'coverage-summary.json');
  if (!fs.existsSync(summaryPath)) return null;
  return JSON.parse(fs.readFileSync(summaryPath, 'utf8'));
}

export function findCoverageEntry(summary, filePath, rootDir) {
  const absolute = path.resolve(rootDir, filePath);
  for (const [key, value] of Object.entries(summary ?? {})) {
    if (key === 'total') continue;
    if (path.resolve(key) === absolute) return value;
  }
  return null;
}
