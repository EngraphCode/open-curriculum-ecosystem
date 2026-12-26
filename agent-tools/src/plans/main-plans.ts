/**
 * What stood on main: the one place that reads it. Its plans are found by the rule by which those
 * of today are found, with the lists as they stood there, and go through the same loader.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { FrontMatterGraph, FrontMatterOptions } from '@oaknational/graph-ingest/front-matter';
import { err, map, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { isMarkdown, tellPlan } from './find-plans.js';
import { commitOfMain, type Compared } from './main-commit.js';
import { pastOf, textsThen, type Past } from './main-files.js';
import { ANOTHER_COMMIT, graphThen, idsIn, noKnownType, type PlansThen } from './main-graph.js';
import { nothingOnMain, withoutPlans } from './no-plans.js';
import { foldersNotRead, LIST_PATH, readPlanLists, type PlanLists } from './plan-lists.js';
import type { PlanWords } from './plan-words.js';
import { onOneLine } from './print.js';
import { isPlanFile, type Checkout } from './read-roots.js';

/** A repository as it stands today, whose past is asked for. */
interface Today {
  readonly repository: string;
  readonly checkout: Checkout;
  readonly lists: PlanLists;
  /** The text of every Markdown file as it is now, by its path from the top. */
  readonly texts: ReadonlyMap<string, string>;
  /** Whether the run is over its own repository, or others, and none of them holds a plan. */
  readonly hasNoPlans: boolean;
}

/** What a file on main is known for a plan by, and read with. */
export interface Reading extends Omit<Compared, 'top'> {
  readonly words: PlanWords;
  readonly forms: FrontMatterOptions;
}

/** What main held of one repository. */
export interface OnMain {
  readonly repository: string;
  /** The commit of main that was read, or nothing where main begins with the one that is checked out. */
  readonly commit: string | undefined;
  /** Whether main itself is checked out, so that this is what it held before its last merge. */
  readonly isMainItself: boolean;
  /** Its lists, or nothing where main had none there, and those of today are used. */
  readonly lists: PlanLists | undefined;
  /** How many plans lay there in each folder that is left to another check today, by the folder. */
  readonly leftToAnother: ReadonlyMap<string, number>;
  /** The id that a file had there, by its path now from the folder of plans, also where it was moved. */
  readonly ids: ReadonlyMap<string, string>;
  /** What its plans say, as far as today's form can hold it. */
  readonly graph: FrontMatterGraph;
  /** Why nothing was compared, where no plan is here and no one commit of main could be told. */
  readonly notCompared?: string;
}

/** The lists of main, and those by which its plans are found, which are today's where main had none. */
interface ListsThen extends Pick<OnMain, 'lists'> {
  readonly used: PlanLists;
}

/**
 * The lists as they stood. Main has none until the change that brings them is merged. Until then no
 * plan there was read by this check, and the lists of that change say which ones are to be.
 */
function listsThen(past: Past, { repository, lists }: Today): Result<ListsThen, CouldNotRunError> {
  if (!past.files.has(LIST_PATH)) {
    return ok({ used: lists, lists: undefined });
  }
  const read = textsThen(past, [LIST_PATH]);
  if (!read.ok) {
    return read;
  }
  const then = readPlanLists(`${repository}/${LIST_PATH}`, read.value.get(LIST_PATH) ?? '');
  return then.ok
    ? ok({ used: then.value, lists: then.value })
    : err({
        name: 'bad-lists-on-main',
        message: `${then.error.message}. That is how it stood on main at ${past.commit}, so it cannot be told which plans main had. ${ANOTHER_COMMIT}`,
      });
}

/** Every plan that main had, and every file that may be one under a type that is no longer known. */
function plansThen(
  past: Past,
  today: Today,
  notRead: readonly string[],
  words: PlanWords,
): Result<PlansThen, CouldNotRunError> {
  const texts = new Map<string, string>();
  const untold = new Map<string, string>();
  const isOut = (file: string): boolean => notRead.some((folder) => file.startsWith(folder));
  const files = [...past.files.keys()].filter((file) => isMarkdown(file) && !isOut(file));
  const held = textsThen(past, files);
  if (!held.ok) {
    return held;
  }
  for (const [file, text] of held.value) {
    const isInFolder =
      file.startsWith(today.checkout.plansFolder) && isPlanFile(posix.basename(file));
    const told = isInFolder ? 'plan' : tellPlan(text, words);
    if (told !== undefined) {
      texts.set(file, text);
    }
    if (told !== undefined && told !== 'plan') {
      untold.set(file, noKnownType(told));
    }
  }
  return ok({ texts, untold });
}

/** Count the plans that main had in each folder that is left to another check today. */
function countLeft(
  past: Past,
  { left_to_another_check }: PlanLists,
  words: PlanWords,
): Result<OnMain['leftToAnother'], CouldNotRunError> {
  const folders = left_to_another_check.map(({ folder }) => folder);
  const files = [...past.files.keys()].filter(
    (file) => isMarkdown(file) && folders.some((folder) => file.startsWith(folder)),
  );
  return map(textsThen(past, files), (texts) => {
    const plans = [...texts]
      .filter(([, text]) => tellPlan(text, words) !== undefined)
      .map(([file]) => file);
    return new Map(
      folders.map((folder) => [folder, plans.filter((file) => file.startsWith(folder)).length]),
    );
  });
}

/** Refuse a plan of main that is still there, in a folder that is not read now: no rule would see that it went. */
function refuseHidden(
  { moved }: Past,
  { repository, lists, texts }: Today,
  plans: Iterable<string>,
): Result<undefined, CouldNotRunError> {
  const notRead = foldersNotRead(lists);
  const hidden = [...plans]
    .map((file) => moved.get(file) ?? file)
    .filter((file) => texts.has(file) && notRead.some((folder) => file.startsWith(folder)));
  return hidden.length === 0
    ? ok(undefined)
    : err({
        name: 'hidden-plan',
        message: onOneLine(
          `${repository}: these plans are read on main, and now lie in a folder that ${LIST_PATH} leaves out, so nothing would say that they went: ${hidden.join(', ')}. Take the entry out, or put the plans back where they are read. A plan that is to go is ended or taken out as a plan.`,
        ),
      });
}

/** Read what one commit of main held of a repository. */
async function readPast(
  past: Past,
  today: Today,
  { words, forms }: Pick<Reading, 'words' | 'forms'>,
): Promise<Result<Omit<OnMain, 'isMainItself'>, CouldNotRunError>> {
  const lists = listsThen(past, today);
  if (!lists.ok) {
    return lists;
  }
  const plans = plansThen(past, today, foldersNotRead(lists.value.used), words);
  if (!plans.ok) {
    return plans;
  }
  const hidden = refuseHidden(past, today, plans.value.texts.keys());
  if (!hidden.ok) {
    return hidden;
  }
  const left = countLeft(past, today.lists, words);
  if (!left.ok) {
    return left;
  }
  const graph = await graphThen(past, today, plans.value, forms);
  if (!graph.ok) {
    return graph;
  }
  const ids = idsIn(graph.value, forms);
  const moves = [...past.moved].flatMap(([before, now]) => {
    const id = ids.get(before);
    return id === undefined ? [] : [[now, id] as const];
  });
  return ok({
    repository: today.repository,
    commit: past.commit,
    lists: lists.value.lists,
    leftToAnother: left.value,
    ids: new Map([...ids, ...moves]),
    graph: graph.value,
  });
}

/** Whether main held a plan at a commit. */
function heldPlans(
  compared: Compared,
  commit: string,
  today: Today,
  words: PlanWords,
): Result<boolean, CouldNotRunError> {
  const past = pastOf(compared, commit);
  if (!past.ok) {
    return past;
  }
  const lists = listsThen(past.value, today);
  if (!lists.ok) {
    return lists;
  }
  const plans = plansThen(past.value, today, foldersNotRead(lists.value.used), words);
  return map(plans, ({ texts }) => texts.size > 0);
}

/** Read what main held of a repository, or say why it cannot be told. */
export async function readMain(
  today: Today,
  { against, runGit, ...reading }: Reading,
): Promise<Result<OnMain, CouldNotRunError>> {
  const compared = { top: today.checkout.top, against, runGit };
  const found = commitOfMain(compared);
  if (!found.ok) {
    const hadPlans = (commit: string): Result<boolean, CouldNotRunError> =>
      heldPlans(compared, commit, today, reading.words);
    return today.hasNoPlans ? withoutPlans(today.repository, found.error, hadPlans) : found;
  }
  const { commit, isMainItself } = found.value;
  if (commit === undefined) {
    return ok(nothingOnMain(today.repository, isMainItself));
  }
  const past = pastOf(compared, commit);
  if (!past.ok) {
    return past;
  }
  const held = await readPast(past.value, today, reading);
  return held.ok ? ok({ ...held.value, isMainItself }) : held;
}
