import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { nodeDisk } from '../src/graph-check/disk.js';
import { IS_LINK } from '../src/graph-check/find-files.js';
import { hermeticGitEnv } from './hermetic-git-env.js';

/**
 * CLI smoke for the built `graph-check` command, over a made-up ontology and a repository on disk: it prints what
 * breaks a rule and ends with 1, refuses a link among the files and in the ontology, and answers a wrong call with how it
 * is called. The disk that it reads gives the text of a file, refuses a link and tells a missing file.
 */

const COMMAND = fileURLToPath(new URL('../dist/src/bin/graph-check.js', import.meta.url));
const PREFIXES =
  '@prefix b: <https://example.org/books#> . @prefix rule: <https://example.org/books-rules#> . @prefix sh: <http://www.w3.org/ns/shacl#> .\n';
const FILES: readonly (readonly [string, string])[] = [
  [
    'rules/shapes/book.ttl',
    `${PREFIXES}rule:titled a sh:NodeShape ; sh:targetClass b:Book ; sh:property rule:title .
rule:title a sh:PropertyShape ; sh:path b:title ; sh:minCount 1 ; sh:message "A book has a title." .`,
  ],
  ['shelf/untitled.ttl', `${PREFIXES}b:untitled a b:Book .`],
];

const repository = mkdtempSync(join(tmpdir(), 'graph-check-smoke-'));

/** Say what is wrong with a run, or nothing. */
function judge(argv: readonly string[], exitCode: number, said: string): readonly string[] {
  const ran = spawnSync(process.execPath, [COMMAND, ...argv], {
    cwd: repository,
    encoding: 'utf8',
  });
  const all = `${ran.stdout}${ran.stderr}`;
  return ran.status === exitCode && all.includes(said)
    ? []
    : [`expected exit ${String(exitCode)} and "${said}", got ${String(ran.status)}\n${all}`];
}

/** Say what is wrong with what the disk answers for a file, or nothing. */
async function judgeRead(name: string, expected: string): Promise<readonly string[]> {
  const read = await nodeDisk.read(join(repository, name));
  const failure = !read.ok && read.error !== 'missing' ? read.error.message : 'missing';
  const answer = read.ok ? read.value : failure;
  return answer === expected ? [] : [`expected "${expected}" of ${name}, got "${answer}"`];
}

try {
  for (const [name, text] of FILES) {
    mkdirSync(join(repository, dirname(name)), { recursive: true });
    writeFileSync(join(repository, name), text);
  }
  const git = (...args: readonly string[]) =>
    execFileSync('git', args, { cwd: repository, env: hermeticGitEnv(repository), stdio: 'pipe' });
  git('init', '--quiet');
  git('add', '--', ...FILES.map(([name]) => name));
  git(
    '-c',
    'user.name=Smoke',
    '-c',
    'user.email=smoke@example.org',
    'commit',
    '--quiet',
    '-m',
    'books',
  );
  symlinkSync('untitled.ttl', join(repository, 'shelf/link.ttl'));
  const faults = [
    ...judge(
      ['--ontology', 'rules', '--against', 'HEAD', 'shelf/*.ttl'],
      1,
      '1 rule run: 2 errors, 0 warnings.\n',
    ),
    ...judge([], 2, 'graph-check --ontology'),
    ...(await judgeRead('shelf/untitled.ttl', `${PREFIXES}b:untitled a b:Book .`)),
    ...(await judgeRead('shelf/link.ttl', IS_LINK)),
    ...(await judgeRead('shelf/gone.ttl', 'missing')),
  ];
  symlinkSync('book.ttl', join(repository, 'rules/shapes/link.ttl'));
  faults.push(...judge(['--ontology', 'rules', 'shelf/*.ttl'], 2, 'shapes/link.ttl is a link'));
  faults.forEach((fault) => process.stderr.write(`graph-check CLI smoke: ${fault}\n`));
  if (faults.length === 0) {
    process.stdout.write('graph-check CLI smoke OK: a fault printed, a wrong call answered\n');
  }
  process.exitCode = faults.length === 0 ? 0 : 1;
} finally {
  rmSync(repository, { recursive: true });
}
