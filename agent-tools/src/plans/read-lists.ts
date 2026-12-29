/**
 * A checkout, surveyed: the lists of its repository, what is passed over because of them, and
 * every plan that lies outside the folder of plans.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import type { CouldNotRunError } from './command-result.js';
import type { PlanFile, PlanFileSystem, TextFile } from './file-system.js';
import {
  asGitSpells,
  filesOf,
  findLate,
  readTexts,
  tellInFolder,
  tellPlan,
  type Late,
  type Untold,
} from './find-plans.js';
import { badLists, foldersNotRead, LIST_PATH, listsOf } from './plan-lists.js';
import type { PlanWords } from './plan-words.js';
import type { ReadLists } from './print-lists.js';
import { onOneLine } from './print.js';
import type { Checkout, Root } from './read-roots.js';
import { refuseLinks } from './refuse-links.js';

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

/** Say why an entry that leaves out nothing is refused. */
function whyEmpty(folder: string, files: readonly string[]): string {
  const what = files.some((file) => file.startsWith(folder))
    ? 'holds no plan'
    : 'is not there, letter for letter';
  return `${folder} ${what}, so its entry leaves out nothing now, and would hide a plan later. Correct the folder, or take the entry out.`;
}

/** What the files of a checkout are. */
interface Survey {
  /** Every plan that is to be read and lies outside the folder of plans, or in a README there, by its path from the top. */
  readonly elsewhere: readonly PlanFile[];
  /** How many plans lie in each folder that is not read, by the folder. */
  readonly passedOver: ReadonlyMap<string, number>;
  /** Each file that is taken for a plan and has no type of one, in words. */
  readonly untold: readonly string[];
  /** Each file with a front matter that something stands before, in words. */
  readonly late: readonly string[];
}

/** The same, with every file that it was made from. */
interface Surveyed extends Survey {
  readonly inFolder: readonly PlanFile[];
  readonly texts: readonly PlanFile[];
}

const inQuotes = (types: readonly string[]): string => `"${types.join('", "')}"`;

function untoldInWords(file: string, { field, types }: Untold): string {
  const typed = types.length === 0 ? 'no type' : `the type ${inQuotes(types)}`;
  const known = field === undefined ? 'in the folder of plans' : `\`${field}\``;
  return `${file} (${known}, with ${typed})`;
}

const lateInWords = (file: string, { line, types }: Late): string =>
  `${file} (line ${String(line)}, ${inQuotes(types)})`;

/** The files of a checkout: those that were read from its folder of plans, and all others. */
interface Files {
  readonly inFolder: readonly PlanFile[];
  readonly others: readonly PlanFile[];
}

/** What a file that is read is refused for, in words, or whether it is a plan. */
interface Judged {
  readonly late?: string;
  readonly untold?: string;
  readonly isPlan: boolean;
}

function judge({ path }: TextFile, told: ReturnType<typeof tellPlan>, late?: Late): Judged {
  if (late !== undefined) {
    return { late: lateInWords(path, late), isPlan: false };
  }
  return told === undefined || told === 'plan'
    ? { isPlan: told === 'plan' }
    : { untold: untoldInWords(path, told), isPlan: false };
}

/** Say of each file what it is. */
function survey(
  { inFolder, others }: Files,
  plansFolder: string,
  notRead: readonly string[],
  words: PlanWords,
): Survey {
  const passedOver = new Map<string, number>();
  const isRead = new Set(inFolder);
  const judged: (readonly [PlanFile, Judged])[] = [];
  for (const file of [...inFolder, ...others]) {
    const isHere = file.path.startsWith(plansFolder);
    const told = isHere
      ? tellInFolder(file.text, isRead.has(file), words)
      : tellPlan(file.text, words);
    const folder = notRead.find((one) => file.path.startsWith(one));
    if (folder === undefined) {
      judged.push([file, judge(file, told, findLate(file.text, words, isHere))]);
    } else {
      passedOver.set(folder, (passedOver.get(folder) ?? 0) + Number(told !== undefined));
    }
  }
  return {
    passedOver,
    elsewhere: judged.flatMap(([file, { isPlan }]) => (isPlan && !isRead.has(file) ? [file] : [])),
    late: judged.flatMap(([, { late }]) => late ?? []),
    untold: judged.flatMap(([, { untold }]) => untold ?? []),
  };
}

/** Say of files that are taken for plans what to do with each. */
const noKnownType = (
  repository: string,
  untold: readonly string[],
  { levels }: PlanWords,
): CouldNotRunError => ({
  name: 'no-known-type',
  message: onOneLine(
    `${repository}: these files have a field that only a plan has, or lie in the folder of plans, and have no \`type\` that is known there: ${untold.join('; ')}. In a plan, write one of these as the \`type\`: ${[...levels].join(', ')}. In a page that is no plan, give the field another name, or move the page out of the folder. Where the plans are not real, name their folder in \`not_real\` of ${LIST_PATH}.`,
  ),
});

/** Say of front matter that comes late where it has to stand. */
const lateFrontMatter = (repository: string, late: readonly string[]): CouldNotRunError => ({
  name: 'late-front-matter',
  message: onOneLine(
    `${repository}: something stands before the front matter of these files, so nothing would read the plan: ${late.join('; ')}. In a plan, make its \`---\` the first line of the file. In a page that shows an example, put the example in a code fence.`,
  ),
});

/** What the checkout of a repository holds. Each path is from its top. */
export interface FromCheckout {
  readonly lists: Omit<ReadLists, 'onMain' | 'leftOnMain'>;
  /** Every plan, those of the folder of plans first. */
  readonly plans: readonly PlanFile[];
  /** Every Markdown file, a plan or not, and the page of every plan that is Turtle. */
  readonly texts: readonly PlanFile[];
}

/** Survey the files of a checkout, and refuse those of which it cannot be told whether they are plans. */
async function surveyOf(
  { repository, lists }: Pick<ReadLists, 'repository' | 'lists'>,
  { top, plansFolder }: Checkout,
  inFolder: readonly PlanFile[],
  { fileSystem, runGit, words }: Sources,
): Promise<Result<Surveyed, CouldNotRunError>> {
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
  const own = asGitSpells(inFolder, files.value);
  const isRead = new Set(own.map((file) => file.path));
  const texts = await readTexts(
    top,
    files.value.filter((file) => !isRead.has(file)),
    fileSystem,
    { terms: words.page, isOut },
  );
  if (!texts.ok) {
    return texts;
  }
  const found = survey({ inFolder: own, others: texts.value }, plansFolder, notRead, words);
  const empty = notRead.find((folder) => (found.passedOver.get(folder) ?? 0) === 0);
  if (empty !== undefined) {
    return err(badLists(repository, whyEmpty(empty, files.value)));
  }
  if (found.late.length > 0) {
    return err(lateFrontMatter(repository, found.late));
  }
  return found.untold.length === 0
    ? ok({ ...found, inFolder: own, texts: texts.value })
    : err(noKnownType(repository, found.untold, words));
}

/**
 * Read the lists of the repository of a root, and find every plan of its checkout.
 *
 * @param inFolder - each plan that was read from its folder of plans, by its path from the top
 */
export async function readCheckout(
  { repository }: Root,
  checkout: Checkout,
  inFolder: readonly PlanFile[],
  sources: Sources,
): Promise<Result<FromCheckout, CouldNotRunError>> {
  const whose = { repository, checkout: checkout.top, plansFolder: checkout.plansFolder };
  const lists = await listsOf(whose, sources.fileSystem);
  if (!lists.ok) {
    return lists;
  }
  const read = { repository, lists: lists.value };
  const found = await surveyOf(read, checkout, inFolder, sources);
  if (!found.ok) {
    return found;
  }
  const { passedOver, elsewhere, inFolder: own, texts } = found.value;
  return ok({
    lists: { ...read, passedOver },
    plans: [...own, ...elsewhere],
    texts: [...own, ...texts],
  });
}
