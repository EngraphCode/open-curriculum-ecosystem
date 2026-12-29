/**
 * The files that a commit holds or could take: what git tracks, and what is new
 * and that no ignore rule keeps out.
 *
 * @packageDocumentation
 */

import type { Result } from '@oaknational/result';

import {
  gitRunAt,
  NO_GLOBAL_EXCLUDES,
  parseTrackedFiles,
  type GitReadFailure,
} from './repository-paths.js';

/** The git arguments that list the tracked files and the new ones that are not ignored. */
const UNIGNORED_FILES_ARGS = [
  ...NO_GLOBAL_EXCLUDES,
  'ls-files',
  '-z',
  '--cached',
  '--others',
  '--exclude-standard',
] as const;

/**
 * List every file of the repository at `repoRoot` that git does not ignore.
 *
 * @remarks
 * The rules are this clone's, never the developer's global excludes file. A
 * tracked file that a rule matches is listed, and so is one deleted from the
 * disk but not yet from the index. git never looks inside a nested checkout: an
 * untracked one is a single entry that ends in `/`, and none of its files is
 * listed. A file in an unfinished merge can be listed more than once.
 *
 * @param repoRoot - The top of the checkout to list.
 * @returns The repo-relative paths, or why git could not list them.
 */
export function listUnignoredFiles(repoRoot: string): Result<readonly string[], GitReadFailure> {
  return parseTrackedFiles(gitRunAt(repoRoot)(UNIGNORED_FILES_ARGS, ''));
}
