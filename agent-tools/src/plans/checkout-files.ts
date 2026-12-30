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
import { refuseLinks } from './refuse-links.js';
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
 * @param notRead - the folders that are left out, where a plan is counted and not judged
 */
export async function readFilesOf(
  top: string,
  inFolder: FolderRead,
  notRead: readonly string[],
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
  const isOut = (file: string): boolean => notRead.some((folder) => file.startsWith(folder));
  const links = await refuseLinks(
    top,
    names.value.filter((file) => !isOut(file)),
    fileSystem,
  );
  if (!links.ok) {
    return links;
  }
  const own = asGitSpells(inFolder.files, names.value);
  const unreadHere = asGitSpells(inFolder.unread, names.value);
  const goals = asGitSpells(inFolder.goals, names.value);
  const isRead = new Set([...own, ...unreadHere, ...goals].map(({ path }) => path));
  const others = await readTexts(
    top,
    names.value.filter((file) => !isRead.has(file)),
    fileSystem,
    { terms: words.page, isOut },
  );
  return others.ok
    ? ok({
        names: names.value,
        inFolder: own,
        others: others.value.files,
        unread: [...unreadHere, ...others.value.unread],
      })
    : others;
}
