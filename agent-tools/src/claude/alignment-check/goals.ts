/**
 * The goals file that is in force: the newest dated one on the default branch of the records.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { git, linesOf, type LookContext } from './look.js';

/** A goals file is named by its date; a second one of the same day has something after it. */
const DATED = /^\d{4}-\d{2}-\d{2}.*\.md$/u;

/**
 * Find the goals file that is in force.
 *
 * @param records - The whole path of the clone that holds the records, fetched already.
 * @param folder - The folder of the goals files in it.
 * @returns The path of the file in that clone, or in plain words why there is none.
 */
export async function findGoalsFile(
  records: string,
  folder: string,
  context: LookContext,
): Promise<Result<string, string>> {
  const listed = await git(
    records,
    ['ls-tree', '--name-only', 'origin/main', posix.join(folder, '/')],
    context,
  );
  if (!listed.ok) {
    return err(`the goals files could not be listed: ${listed.error}`);
  }
  const newest = linesOf(listed.value)
    .filter((path) => DATED.test(posix.basename(path)))
    .toSorted((a, b) => a.localeCompare(b))
    .at(-1);
  return newest === undefined
    ? err('the goals folder holds no dated file on origin/main')
    : ok(newest);
}
