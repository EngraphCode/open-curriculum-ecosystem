/**
 * The lists of a repository, held against its files: what is passed over because of them, and
 * which of their entries the main branch does not have.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import type { CouldNotRunError } from './command-result.js';
import type { PlanFileSystem } from './file-system.js';
import { filesOf, isPlanText, readMarkdown } from './find-plans.js';
import { textBefore } from './id-before.js';
import {
  badLists,
  foldersNotRead,
  LIST_PATH,
  listsOf,
  readPlanLists,
  type PlanLists,
} from './plan-lists.js';
import type { PlanWords } from './plan-words.js';
import type { ReadLists } from './print-lists.js';
import type { Root } from './read-roots.js';

/** What the files and the past of a repository are read from, and the words that make a file a plan. */
export interface Sources {
  readonly fileSystem: PlanFileSystem;
  readonly runGit: GitRunner;
  /** The commit that the plans are compared with. */
  readonly against: string;
  readonly words: PlanWords;
}

/** Where a root is in the checkout that holds it. */
export interface Checkout {
  /** The top folder. */
  readonly top: string;
  /** The folder of the root, from the top, ended by `/`. */
  readonly plansFolder: string;
}

/** Find the checkout that holds a root. */
export function checkoutOf(
  { folder }: Root,
  { runGit }: Pick<Sources, 'runGit'>,
): Result<Checkout, CouldNotRunError> {
  const asked = runGit(['rev-parse', '--show-toplevel', '--show-prefix'], folder);
  if (!asked.ok) {
    return err({
      name: 'no-checkout',
      message: `${folder} is in no checkout of git, so neither the lists of its repository nor its other files can be read. Give a folder of plans that is in one.`,
      cause: asked.error,
    });
  }
  const [top = '', prefix = ''] = asked.value.split('\n');
  return ok({ top, plansFolder: prefix });
}

/** The folders that the lists of the main branch name. Lists that cannot be read there name none, so that every entry is told as new. */
function foldersOnMain(
  repository: string,
  { top }: Checkout,
  { against, runGit }: Sources,
): ReadonlySet<string> {
  const text = textBefore(top, against, LIST_PATH, runGit);
  const lists = text === undefined ? undefined : readPlanLists(`${repository} on main`, text);
  return new Set(lists?.ok === true ? foldersNotRead(lists.value) : []);
}

/** Say why an entry that leaves out nothing is refused. */
function whyEmpty(folder: string, files: readonly string[]): string {
  const what = files.some((file) => file.startsWith(folder))
    ? 'holds no plan'
    : 'is not there, letter for letter';
  return `${folder} ${what}, so its entry leaves out nothing now, and would hide a plan later. Correct the folder, or take the entry out.`;
}

/** Count the plans in each folder that is not read, and refuse a folder with none. */
async function countPassedOver(
  repository: string,
  lists: PlanLists,
  { top }: Checkout,
  { fileSystem, runGit, words }: Sources,
): Promise<Result<ReadonlyMap<string, number>, CouldNotRunError>> {
  const files = filesOf(top, runGit);
  if (!files.ok) {
    return files;
  }
  const counts = new Map<string, number>();
  for (const folder of foldersNotRead(lists)) {
    const inside = files.value.filter((file) => file.startsWith(folder));
    const texts = await readMarkdown(top, inside, fileSystem);
    if (!texts.ok) {
      return texts;
    }
    const plans = texts.value.filter(({ text }) => isPlanText(text, words));
    if (plans.length === 0) {
      return err(badLists(repository, whyEmpty(folder, files.value)));
    }
    counts.set(folder, plans.length);
  }
  return ok(counts);
}

/** Read the lists of the repository of a root. */
export async function readLists(
  root: Root,
  checkout: Checkout,
  sources: Sources,
): Promise<Result<ReadLists, CouldNotRunError>> {
  const { repository } = root;
  const whose = { repository, checkout: checkout.top, plansFolder: checkout.plansFolder };
  const lists = await listsOf(whose, sources.fileSystem);
  if (!lists.ok) {
    return lists;
  }
  const passedOver = await countPassedOver(repository, lists.value, checkout, sources);
  return passedOver.ok
    ? ok({
        repository,
        lists: lists.value,
        passedOver: passedOver.value,
        onMain: foldersOnMain(repository, checkout, sources),
      })
    : passedOver;
}
