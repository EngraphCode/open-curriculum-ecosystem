/**
 * Every file of a checkout that may hold a plan, read once each: those of its folder of plans, which
 * were read before, and all others.
 *
 * @packageDocumentation
 */

import { ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import type { CouldNotRunError } from './command-result.js';
import type { PlanFile, PlanFileSystem } from './file-system.js';
import { asGitSpells, filesOf, readTexts } from './find-plans.js';
import type { PlanWords } from './plan-words.js';
import { linksNotRead } from './refuse-links.js';
import type { FolderRead, ReadFiles } from './unread.js';

/** The files of a checkout. Each path is from its top. */
interface CheckoutFiles extends Pick<ReadFiles, 'unread'> {
  /** The path of every file, of whatever kind. */
  readonly names: readonly string[];
  readonly inFolder: readonly PlanFile[];
  readonly others: readonly PlanFile[];
}

/**
 * Read what may hold a plan in a checkout.
 *
 * @param inFolder - each file of its folder of plans, read or not, by its path from the top
 */
export async function readFilesOf(
  top: string,
  inFolder: FolderRead,
  {
    fileSystem,
    runGit,
    words,
  }: { readonly fileSystem: PlanFileSystem; readonly runGit: GitRunner; readonly words: PlanWords },
): Promise<Result<CheckoutFiles, CouldNotRunError>> {
  const names = filesOf(top, runGit);
  if (!names.ok) {
    return names;
  }
  const own = asGitSpells(inFolder.files, names.value);
  const unreadHere = asGitSpells(inFolder.unread, names.value);
  const goals = asGitSpells(inFolder.goals, names.value);
  const inFolderNow = new Set([...own, ...unreadHere, ...goals].map(({ path }) => path));
  const links = (await linksNotRead(top, names.value, fileSystem)).filter(
    ({ path }) => !inFolderNow.has(path),
  );
  const isRead = new Set([...inFolderNow, ...links.map(({ path }) => path)]);
  const others = await readTexts(
    top,
    names.value.filter((file) => !isRead.has(file)),
    fileSystem,
    words.page,
  );
  return ok({
    names: names.value,
    inFolder: own,
    others: others.files,
    unread: [...unreadHere, ...links, ...others.unread],
  });
}
