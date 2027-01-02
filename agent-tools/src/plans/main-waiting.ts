/**
 * What waits in a checkout, in no commit yet: the merge of other branches, and the change of a file.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { map, ok, type Result } from '@oaknational/result';

import { ask, refuse, type Compared } from './ask-of-main.js';
import type { CouldNotRunError } from './command-result.js';
import { readOne, type PlanFileSystem } from './file-system.js';

/** Where git writes the commits of a merge that waits. The file is there only while one does. */
const MERGE_HEAD = ['rev-parse', '--path-format=absolute', '--git-path', 'MERGE_HEAD'] as const;

/**
 * Find the commits whose merge waits to be committed, or none. They are read from the file that git keeps of them,
 * one on each line: asked for `MERGE_HEAD` by its name, git gives the first alone, or a tag that is called so.
 */
export async function findMerging(
  compared: Compared,
  fileSystem: PlanFileSystem,
): Promise<Result<readonly string[], CouldNotRunError>> {
  const asked = ask(compared, MERGE_HEAD, 'whether a merge waits to be committed');
  if (!asked.ok) {
    return asked;
  }
  const { dir, base } = path.parse(asked.value);
  const read = await readOne(fileSystem, dir, base);
  if (read.ok) {
    return ok(read.value.text.split('\n').filter((line) => line !== ''));
  }
  const { name, message, cause } = read.error;
  return name === 'missing-file'
    ? ok([])
    : refuse(
        'main-not-read',
        `${message} It names the commits of a merge that waits to be committed in ${compared.top}, so it cannot be told which main to compare the plans with. See that you may read the file, and run this again.`,
        cause,
      );
}

/** How git lists a file that it was told to take as unchanged, by a small letter, or as absent, by an `S`. */
const IS_HIDDEN = /^[a-zS] /u;

/**
 * Whether a file that git tracks is changed since the commit that is checked out. One that git was told to say nothing
 * of, by `git update-index --assume-unchanged` or `--skip-worktree`, counts as changed, since git hides it if it is.
 */
export function isChanged(compared: Compared, head: string): Result<boolean, CouldNotRunError> {
  const changed = ask(compared, ['diff', '--name-only', head, '--'], 'what is in no commit yet');
  if (!changed.ok || changed.value !== '') {
    return map(changed, () => true);
  }
  const listed = ask(compared, ['ls-files', '-v', '-z'], 'which files it was told to hide');
  return map(listed, (files) => files.split('\0').some((file) => IS_HIDDEN.test(file)));
}
