import { spawnSync } from 'node:child_process';
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { headerRecord } from '../src/foundations-proof/runs.js';
import type { Machine } from '../src/foundations-proof/runs.js';

/**
 * CLI smoke for the refusals of `foundations-proof`, through its entry, as its
 * script runs it: from source under tsx, from the repository's root. A timing
 * run that is not told its machine, its machine's uncertainty, or a number of
 * processes that balances the sides, ends with exit 2 and the reason on stderr,
 * having written nothing to stdout and timed nothing; `compare` refuses, with
 * exit 1, two runs of different machines and a file that holds two runs. No
 * case reaches a timing: every one is refused before the element is read.
 *
 * What this smoke does not prove, and where it is proven instead: the rules
 * these refusals apply (`runs.unit.test.ts`, `judgement.unit.test.ts`).
 */
const repoRoot = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const CLI = path.join(repoRoot, 'agent-tools/src/foundations-proof/cli.ts');
const ELEMENT = 'packages/foundations/parts/dist/tree-arithmetic/index.js';

function fail(message: string): never {
  process.stderr.write(`foundations-proof cli smoke: ${message}\n`);
  process.exit(1);
}

function machine(cpu: string): Machine {
  return {
    name: 'bench',
    estimatedSystematicUncertainty: 0.05,
    cpu,
    cores: 8,
    arch: 'arm64',
    platform: 'darwin',
    memoryBytes: 1,
  };
}

function headerLine(cpu: string): string {
  return JSON.stringify(
    headerRecord({
      command: ['foundations-proof', 'timing'],
      commit: 'abc',
      uncommittedChanges: false,
      node: 'v26.0.0',
      machine: machine(cpu),
    }),
  );
}

const dir = realpathSync(mkdtempSync(path.join(tmpdir(), 'oak-foundations-proof-')));
const ON_A = path.join(dir, 'on-a.jsonl');
const ON_B = path.join(dir, 'on-b.jsonl');
const TWO_RUNS = path.join(dir, 'two-runs.jsonl');
writeFileSync(ON_A, `${headerLine('A')}\n`);
writeFileSync(ON_B, `${headerLine('B')}\n`);
writeFileSync(TWO_RUNS, `${headerLine('B')}\n${headerLine('A')}\n`);

const CASES = [
  {
    args: ['timing', '--element', ELEMENT, '--uncertainty', '0.05'],
    status: 2,
    says: 'No machine was named',
  },
  {
    args: ['timing', '--element', ELEMENT, '--machine', 'bench'],
    status: 2,
    says: 'No uncertainty was given',
  },
  {
    args: ['timing', '--element', ELEMENT, '--machine', 'bench', '--uncertainty', '0'],
    status: 2,
    says: 'is not a fraction above nothing and below one',
  },
  {
    args: [
      'timing',
      '--element',
      ELEMENT,
      '--machine',
      'bench',
      '--uncertainty',
      '0.05',
      '--processes',
      '7',
    ],
    status: 2,
    says: 'multiple of 5',
  },
  { args: ['compare', ON_A, ON_B], status: 1, says: 'different machines' },
  { args: ['compare', TWO_RUNS, ON_B], status: 1, says: 'more than one run' },
] as const;

const misread: string[] = [];
try {
  for (const { args, status, says } of CASES) {
    const result = spawnSync(process.execPath, ['--import', 'tsx', CLI, ...args], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    const name = args.join(' ').replaceAll(dir, '<tmp>');
    if (result.status !== status) {
      misread.push(`${name}: expected exit ${String(status)}, got ${String(result.status)}`);
    }
    if (!result.stderr.includes(says)) {
      misread.push(`${name}: expected "${says}" on stderr, got:\n${result.stderr.slice(0, 600)}`);
    }
    if (result.stdout !== '') {
      misread.push(`${name}: expected nothing on stdout, got:\n${result.stdout.slice(0, 600)}`);
    }
    if (result.stderr.includes('    at ')) {
      misread.push(`${name}: the refusal carried a stack trace`);
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}

if (misread.length > 0) {
  fail(`${String(misread.length)} refusal(s) misread:\n${misread.join('\n')}`);
}
process.stdout.write(
  `foundations-proof cli smoke OK: ${String(CASES.length)} runs refused at the entry, each with its exit code and reason, none timed\n`,
);
