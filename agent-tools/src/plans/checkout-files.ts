/**
 * Every file of a checkout that may hold a plan, read once each: those of its folder of plans, which
 * were read before, and all others.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import { withSlashes } from '../core/path-separators.js';
import type { CouldNotRunError } from './command-result.js';
import { readOne, type PlanFile, type PlanFileSystem, type TextFile } from './file-system.js';
import { asGitSpells, filesOf, mayBePlan } from './find-plans.js';
import { isOtherForm, refuseOtherForm } from './other-forms.js';
import type { PageTerms } from './page-terms.js';
import type { PlanWords } from './plan-words.js';
import { linksNotRead } from './refuse-links.js';
import { isTurtle, pageAsRead } from './turtle-page.js';
import { asUnread, type FolderRead, type ReadFiles, type Unread } from './unread.js';

/** The files of a checkout. Each path is from its top. */
interface CheckoutFiles extends Pick<ReadFiles, 'unread'> {
  /** The path of every file, of whatever kind. */
  readonly names: readonly string[];
  readonly inFolder: readonly PlanFile[];
  readonly others: readonly PlanFile[];
}

/** The text that is judged of a file: that of the page, where it is Turtle. Nothing where that holds no plan. */
async function asPage(
  checkout: string,
  file: TextFile,
  terms: PageTerms,
): Promise<Result<PlanFile | undefined, CouldNotRunError>> {
  if (isOtherForm(file.path)) {
    return refuseOtherForm(file, terms);
  }
  return isTurtle(file.path)
    ? pageAsRead(file, terms, withSlashes(path.join(checkout, file.path)))
    : ok(file);
}

/**
 * Read each Markdown file of these as it stands, and each file of Turtle that holds a plan as the page
 * of the plan. One that git lists and that is gone is taken out by this change. Each that the disk does not
 * give, that is no UTF-8 or no good Turtle, that is no plan as it stands, or that holds one in another form is
 * given with why.
 */
async function readTexts(
  checkout: string,
  files: readonly string[],
  fileSystem: PlanFileSystem,
  terms: PageTerms,
): Promise<ReadFiles> {
  const texts: PlanFile[] = [];
  const unread: Unread[] = [];
  for (const file of files.filter(mayBePlan)) {
    const read = await readOne(fileSystem, checkout, file);
    if (!read.ok && read.error.name === 'missing-file') {
      continue;
    }
    if (!read.ok) {
      unread.push(asUnread(file, read.error));
      continue;
    }
    const page = await asPage(checkout, read.value, terms);
    if (!page.ok) {
      unread.push({ ...read.value, error: page.error });
    } else if (page.value !== undefined) {
      texts.push(page.value);
    }
  }
  return { files: texts, unread };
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
