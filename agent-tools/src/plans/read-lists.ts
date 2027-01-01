/**
 * A checkout, surveyed: the lists of its repository, what is passed over, and
 * every plan that lies outside the folder of plans.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import { readFilesOf } from './checkout-files.js';
import type { CouldNotRunError } from './command-result.js';
import type { PlanFile, PlanFileSystem } from './file-system.js';
import { hasLatePlan, isMarkdown, isMoreThanWords, tellPlan } from './find-plans.js';
import { isNotRead, listsOf } from './plan-lists.js';
import type { PlanWords } from './plan-words.js';
import type { ReadLists } from './print-lists.js';
import { onOneLine } from './print.js';
import type { Checkout, Root } from './read-roots.js';
import type { FolderRead, ReadFiles } from './unread.js';

/** What the files of a repository are read from, and the words that make a file a plan. */
export interface Sources {
  readonly fileSystem: PlanFileSystem;
  readonly runGit: GitRunner;
  readonly words: PlanWords;
}

/** Find the checkout that holds a root. */
export function checkoutOf(
  { folder, inCheckout }: Root,
  { runGit }: Pick<Sources, 'runGit'>,
): Result<Checkout, CouldNotRunError> {
  if (inCheckout !== undefined) {
    return ok(inCheckout);
  }
  const asked = runGit(['rev-parse', '--show-toplevel', '--show-prefix'], folder);
  if (!asked.ok) {
    return err({
      name: 'no-checkout',
      message: `${folder} is in no checkout of git, so neither the lists of its repository nor its other files can be read. Give a folder that is in one.`,
      cause: asked.error,
    });
  }
  const [top = '', prefix = ''] = asked.value.split('\n');
  return ok({ top, plansFolder: prefix });
}

/** What the files of a checkout are. */
interface Survey {
  /** Every plan that is to be read and lies outside the folder of plans, by its path from the top. */
  readonly elsewhere: readonly PlanFile[];
  /** How many plans lie in the folder that is passed over. */
  readonly passedOver: number;
  /** The path of each page of Markdown that is taken for a plan, which only Turtle is. */
  readonly pages: readonly string[];
}

/** The same, with every file that it was made from, and those that cannot be read. */
interface Surveyed extends Survey, Pick<ReadFiles, 'unread'> {
  readonly inFolder: readonly PlanFile[];
  readonly texts: readonly PlanFile[];
}

/** The files of a checkout: those that were read from its folder of plans, and all others. */
interface Files {
  readonly inFolder: readonly PlanFile[];
  readonly others: readonly PlanFile[];
}

/** Say of each file what it is. */
function survey({ inFolder, others }: Files, plansFolder: string, words: PlanWords): Survey {
  const isRead = new Set(inFolder);
  const isPlan = ({ text }: PlanFile): boolean => tellPlan(text, words) !== undefined;
  /** A page in the folder of plans is one of them, unless it is a README with words about them. */
  const isPlanPage = (file: PlanFile): boolean => {
    const isHere = file.path.startsWith(plansFolder);
    return (
      isRead.has(file) ||
      hasLatePlan(file.text, words, isHere) ||
      (isHere ? isMoreThanWords(file.text, words) : isPlan(file))
    );
  };
  const all = [...inFolder, ...others];
  const read = all.filter(({ path }) => !isNotRead(path));
  return {
    passedOver: all.filter((file) => isNotRead(file.path) && isPlan(file)).length,
    elsewhere: read.filter((file) => !isMarkdown(file.path) && !isRead.has(file)),
    pages: read.filter((file) => isMarkdown(file.path) && isPlanPage(file)).map(({ path }) => path),
  };
}

/** Say of pages that are taken for plans what to do with each. */
const notTurtle = (repository: string, pages: readonly string[]): CouldNotRunError => ({
  name: 'plan-not-turtle',
  message: onOneLine(
    `${repository}: a plan is Turtle, in a file whose name ends in .ttl, and these are Markdown: ${pages.join(', ')}. Write each plan as Turtle at the same path but for the ending, and take the Markdown file out. Move a page that is no plan out of the folder of plans. Elsewhere, take out of it the \`type\` or the field that only a plan has, or put an example in a code fence.`,
  ),
});

/** What the checkout of a repository holds, and what of it cannot be read as a plan. Each path is from its top. */
export interface FromCheckout extends Pick<ReadFiles, 'unread'> {
  readonly lists: ReadLists;
  /** Every plan, those of the folder of plans first. */
  readonly plans: readonly PlanFile[];
  /** Every Markdown file that is no plan, and the page of every plan. */
  readonly texts: readonly PlanFile[];
}

/** Survey the files of a checkout, and refuse each plan that is a page of Markdown. */
async function surveyOf(
  { repository }: Pick<ReadLists, 'repository'>,
  { top, plansFolder }: Checkout,
  inFolder: FolderRead,
  sources: Sources,
): Promise<Result<Surveyed, CouldNotRunError>> {
  const files = await readFilesOf(top, inFolder, sources);
  if (!files.ok) {
    return files;
  }
  const { unread, inFolder: own, others } = files.value;
  const found = survey({ inFolder: own, others }, plansFolder, sources.words);
  return found.pages.length === 0
    ? ok({ ...found, inFolder: own, texts: others, unread })
    : err(notTurtle(repository, found.pages));
}

/**
 * Read the lists of the repository of a root, and find every plan of its checkout.
 *
 * @param inFolder - each file of its folder of plans, read or not, by its path from the top
 */
export async function readCheckout(
  { repository }: Root,
  checkout: Checkout,
  inFolder: FolderRead,
  sources: Sources,
): Promise<Result<FromCheckout, CouldNotRunError>> {
  const whose = { repository, checkout: checkout.top };
  const lists = await listsOf(whose, sources.fileSystem);
  if (!lists.ok) {
    return lists;
  }
  const read = { repository, lists: lists.value };
  const found = await surveyOf(read, checkout, inFolder, sources);
  if (!found.ok) {
    return found;
  }
  const { passedOver, elsewhere, inFolder: own, texts, unread } = found.value;
  return ok({
    lists: { ...read, passedOver },
    plans: [...own, ...elsewhere],
    texts: [...own, ...texts],
    unread,
  });
}
