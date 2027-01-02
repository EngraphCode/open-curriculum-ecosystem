/**
 * A checkout, surveyed: the lists of its repository, what is passed over, and
 * every plan that lies outside the folder of plans.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import { withSlashes } from '../core/path-separators.js';
import { readFilesOf } from './checkout-files.js';
import type { CouldNotRunError } from './command-result.js';
import type { PlanFile, PlanFileSystem } from './file-system.js';
import { isMarkdown, isPlanPage } from './find-plans.js';
import { isNotRead, listsOf, PASSED_OVER } from './plan-lists.js';
import type { PlanWords } from './plan-words.js';
import type { ReadLists } from './print-lists.js';
import type { Checkout, Root } from './read-roots.js';
import type { FolderRead, ReadFiles, Unread } from './unread.js';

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
      message: `${withSlashes(folder)} is in no checkout of git, so neither the lists of its repository nor its other files can be read. Give a folder that is in one.`,
      cause: asked.error,
    });
  }
  const [top = '', prefix = ''] = asked.value.split('\n');
  return ok({ top, plansFolder: prefix });
}

/** A page of Markdown that is refused, and whether it lies in the folder of plans. */
interface RefusedPage {
  readonly file: PlanFile;
  readonly isInFolder: boolean;
}

/** What the files of a checkout are. */
interface Survey {
  /** Every plan that is to be read and lies outside the folder of plans, by its path from the top. */
  readonly elsewhere: readonly PlanFile[];
  /** How many pages of Markdown lie in the folder that is passed over, whatever they say. */
  readonly passedOver: number;
  /** Each page of Markdown that is refused: every one in the folder of plans, and elsewhere one that is a plan. */
  readonly pages: readonly RefusedPage[];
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

/**
 * Say of each file what it is. A page of Markdown in the folder of plans is refused whatever it is called and
 * whatever it says, since an old plan that lost its head would else be checked by nobody.
 */
function survey({ inFolder, others }: Files, words: PlanWords): Survey {
  const isRead = new Set(inFolder);
  const all = [...inFolder, ...others];
  const read = all.filter(({ path }) => !isNotRead(path));
  return {
    passedOver: all.filter(({ path }) => isNotRead(path)).length,
    elsewhere: read.filter((file) => !isMarkdown(file.path) && !isRead.has(file)),
    pages: read
      .filter((file) => isMarkdown(file.path))
      .map((file) => ({ file, isInFolder: isRead.has(file) }))
      .filter(({ file, isInFolder }) => isInFolder || isPlanPage(file.text, words)),
  };
}

const NOT_TURTLE = 'A plan is Turtle, in a file whose name ends in .ttl, and this one is Markdown.';

/** Say of a page that is refused what to do with it. */
const notTurtle = ({ file: { path, text }, isInFolder }: RefusedPage): Unread => ({
  path,
  text,
  error: {
    name: 'plan-not-turtle',
    message: isInFolder
      ? `${NOT_TURTLE} Write it as a plan in Turtle, or move it out of the folder of plans. The Turtle stands at the same path but for the ending, and the Markdown file goes. Where you move one that main has too, move it, with the text that main has, to \`${PASSED_OVER}\`, leave no other new copy of it, and stage it: the plans of main are compared.`
      : `${NOT_TURTLE} Write it as Turtle at the same path but for the ending, and take the Markdown file out. If it is no plan, take out of it the \`type\` or the field that only a plan has, or put an example in a code fence.`,
  },
});

/** What the checkout of a repository holds, and what of it cannot be read as a plan. Each path is from its top. */
export interface FromCheckout extends Pick<ReadFiles, 'unread'> {
  readonly lists: ReadLists;
  /** Every plan, those of the folder of plans first. */
  readonly plans: readonly PlanFile[];
  /** Every Markdown file, and the page of every plan in Turtle. */
  readonly texts: readonly PlanFile[];
}

/** Survey the files of a checkout. Each page of Markdown that is refused is among those that cannot be read. */
async function surveyOf(
  { top }: Checkout,
  inFolder: FolderRead,
  sources: Sources,
): Promise<Result<Surveyed, CouldNotRunError>> {
  const files = await readFilesOf(top, inFolder, sources);
  if (!files.ok) {
    return files;
  }
  const { unread, inFolder: own, others } = files.value;
  const found = survey({ inFolder: own, others }, sources.words);
  const pages = new Set(found.pages.map(({ file }) => file));
  return ok({
    ...found,
    inFolder: own.filter((file) => !pages.has(file)),
    texts: [...own, ...others],
    unread: [...unread, ...found.pages.map(notTurtle)],
  });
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
  const found = await surveyOf(checkout, inFolder, sources);
  if (!found.ok) {
    return found;
  }
  const { passedOver, elsewhere, inFolder: own, texts, unread } = found.value;
  return ok({
    lists: { repository, lists: lists.value, passedOver },
    plans: [...own, ...elsewhere],
    texts,
    unread,
  });
}
