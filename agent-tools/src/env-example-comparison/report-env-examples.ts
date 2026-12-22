/**
 * Finds each tracked env example and the real files beside it, and reports how they differ.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { compareEnvFiles, type ComparisonOptions } from './compare-env-files.js';
import { publishedWords } from './published-words.js';

const REAL_FILES = ['.env', '.env.local'] as const;
const PUBLISHED_FILES = ['*.md', '*.ts', '*.json', '*.env.example', ':!.agent', ':!**/tests/**'];
const GIT_OUTPUT_LIMIT = 256 * 1024 * 1024;

/** The output of a git command over the repository's tracked files. */
function git(root: string, args: readonly string[]): string {
  return execFileSync('git', ['-C', root, ...args], {
    encoding: 'utf8',
    maxBuffer: GIT_OUTPUT_LIMIT,
  });
}

/** The lines for one folder: each real file against the example, or the one that is missing. */
function reportFolder(root: string, folder: string, options: ComparisonOptions): readonly string[] {
  const example = join(folder, '.env.example');
  const reals = REAL_FILES.map((file) => join(folder, file)).filter((path) =>
    existsSync(join(root, path)),
  );
  const hasExample = existsSync(join(root, example));
  if (hasExample && reals.length === 0) {
    return [`${example}: no real file beside it`];
  }
  const exampleText = hasExample ? readFileSync(join(root, example), 'utf8') : '';
  return reals.flatMap((real) => [
    hasExample ? `${real} against ${example}` : `${real}: no example beside it`,
    ...compareEnvFiles(
      { example: exampleText, real: readFileSync(join(root, real), 'utf8') },
      options,
    ),
  ]);
}

/**
 * The lines for every folder that is a workspace or holds an example.
 *
 * @param root - The repository's root
 * @param withComments - Whether to list the comments that differ
 */
export function reportEnvExamples(root: string, withComments: boolean): readonly string[] {
  const tracked = git(root, ['ls-files', '--', 'package.json', '*/package.json', '*.env.example']);
  const folders = new Set(
    tracked
      .trim()
      .split('\n')
      .map((path) => dirname(path)),
  );
  const published = publishedWords(git(root, ['grep', '-Ihe', '', '--', ...PUBLISHED_FILES]));
  return [...folders].flatMap((folder) => reportFolder(root, folder, { published, withComments }));
}
