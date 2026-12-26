/**
 * A checkout, surveyed: the lists of its repository, what is passed over because of them, and
 * every plan that lies outside the folder of plans.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import type { CouldNotRunError } from './command-result.js';
import type { PlanFileSystem, TextFile } from './file-system.js';
import { filesOf, readMarkdown, tellPlan, type Untold } from './find-plans.js';
import { textBefore } from './id-before.js';
import { badLists, foldersNotRead, LIST_PATH, listsOf, readPlanLists } from './plan-lists.js';
import type { PlanWords } from './plan-words.js';
import type { ReadLists } from './print-lists.js';
import { onOneLine } from './print.js';
import type { Checkout, Root } from './read-roots.js';
import { refuseLinks } from './refuse-links.js';

/** What the files and the past of a repository are read from, and the words that make a file a plan. */
export interface Sources {
  readonly fileSystem: PlanFileSystem;
  readonly runGit: GitRunner;
  /** The commit that the plans are compared with. */
  readonly against: string;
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

/** What the files of a checkout hold beside the plans that were read from its folder of plans. */
interface Survey {
  /** Every plan that is to be read, by its path from the top. */
  readonly elsewhere: readonly TextFile[];
  /** How many plans lie in each folder that is not read, by the folder. */
  readonly passedOver: ReadonlyMap<string, number>;
  /** Each file that may be a plan under a type that nobody knows, in words. */
  readonly untold: readonly string[];
}

function inWords(file: string, { field, types }: Untold): string {
  const typed = types.length === 0 ? 'no type' : `the type "${types.join('", "')}"`;
  return `${file} (\`${field}\`, with ${typed})`;
}

/** Sort the files that were not read from the folder of plans. */
function survey(files: readonly TextFile[], notRead: readonly string[], words: PlanWords): Survey {
  const elsewhere: TextFile[] = [];
  const passedOver = new Map<string, number>();
  const untold: string[] = [];
  for (const file of files) {
    const told = tellPlan(file.text, words);
    const folder = notRead.find((one) => file.path.startsWith(one));
    if (told !== undefined && folder !== undefined) {
      passedOver.set(folder, (passedOver.get(folder) ?? 0) + 1);
    } else if (told === 'plan') {
      elsewhere.push(file);
    } else if (told !== undefined) {
      untold.push(inWords(file.path, told));
    }
  }
  return { elsewhere, passedOver, untold };
}

/** Say of files that may be plans what to do with each. */
const noKnownType = (
  repository: string,
  untold: readonly string[],
  { levels }: PlanWords,
): CouldNotRunError => ({
  name: 'no-known-type',
  message: onOneLine(
    `${repository}: these files have a field that only a plan has, and no \`type\` that is known: ${untold.join('; ')}. In a plan, write one of these as the \`type\`: ${[...levels].join(', ')}. In a page that is no plan, give the field another name. Where the plans are not real, name their folder in \`not_real\` of ${LIST_PATH}.`,
  ),
});

/** What a repository gives beside the plans in its folder of plans. */
export interface FromCheckout {
  readonly lists: ReadLists;
  /** Every plan that lies elsewhere, by its path from the top of the checkout. */
  readonly elsewhere: readonly TextFile[];
}

/** Survey the files of a checkout, and refuse those of which it cannot be told whether they are plans. */
async function surveyOf(
  { repository, lists }: Pick<ReadLists, 'repository' | 'lists'>,
  { top }: Checkout,
  isRead: ReadonlySet<string>,
  { fileSystem, runGit, words }: Sources,
): Promise<Result<Survey, CouldNotRunError>> {
  const files = filesOf(top, runGit);
  if (!files.ok) {
    return files;
  }
  const notRead = foldersNotRead(lists);
  const isOut = (file: string): boolean => notRead.some((folder) => file.startsWith(folder));
  const links = await refuseLinks(
    top,
    files.value.filter((file) => !isOut(file)),
    fileSystem,
  );
  if (!links.ok) {
    return links;
  }
  const texts = await readMarkdown(
    top,
    files.value.filter((file) => !isRead.has(file)),
    fileSystem,
  );
  if (!texts.ok) {
    return texts;
  }
  const found = survey(texts.value, notRead, words);
  const empty = notRead.find((folder) => !found.passedOver.has(folder));
  if (empty !== undefined) {
    return err(badLists(repository, whyEmpty(empty, files.value)));
  }
  return found.untold.length === 0 ? ok(found) : err(noKnownType(repository, found.untold, words));
}

/**
 * Read the lists of the repository of a root, and find every plan of its checkout that was not read
 * from its folder of plans.
 *
 * @param isRead - the path, from the top, of each plan that was
 */
export async function readCheckout(
  { repository }: Root,
  checkout: Checkout,
  isRead: ReadonlySet<string>,
  sources: Sources,
): Promise<Result<FromCheckout, CouldNotRunError>> {
  const whose = { repository, checkout: checkout.top, plansFolder: checkout.plansFolder };
  const lists = await listsOf(whose, sources.fileSystem);
  if (!lists.ok) {
    return lists;
  }
  const read = { repository, lists: lists.value };
  const found = await surveyOf(read, checkout, isRead, sources);
  if (!found.ok) {
    return found;
  }
  const { passedOver, elsewhere } = found.value;
  const onMain = foldersOnMain(repository, checkout, sources);
  return ok({ lists: { ...read, passedOver, onMain }, elsewhere });
}
