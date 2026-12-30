/**
 * What stood on main: the one place that reads it. Its plans are found by the rule by which those
 * of today are found, with the lists as they stood there, and go through the same loader.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { Quad } from '@oaknational/graph-core/term';
import type { FrontMatterOptions } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { tellPlan } from './find-plans.js';
import { isGoalFile } from './goals/goal-files.js';
import { goalsThen } from './goals/goals-on-main.js';
import { commitOfMain, type Compared } from './main-commit.js';
import { pastOf, textsThen, type Past } from './main-files.js';
import {
  ANOTHER_COMMIT,
  graphThen,
  idsIn,
  NOTHING,
  noKnownType,
  unreadable,
  type PlansThen,
} from './main-graph.js';
import { inAnotherForm, mayHoldPlan, pagesThen, plansThere } from './main-pages.js';
import type { OnMain } from './on-main.js';
import { foldersNotRead, LIST_PATH, readPlanLists, type PlanLists } from './plan-lists.js';
import type { PlanWords } from './plan-words.js';
import { onOneLine } from './print.js';
import { isPlanFile, type Checkout } from './read-roots.js';

/** A repository as it stands today, whose past is asked for. */
interface Today {
  readonly repository: string;
  readonly checkout: Checkout;
  readonly lists: PlanLists;
  /** The text of every Markdown file as it is now, and of the page of every plan in Turtle, by its path from the top. */
  readonly texts: ReadonlyMap<string, string>;
}

/** What a file on main is known for a plan by, and read with. */
export interface Reading extends Omit<Compared, 'top'> {
  readonly words: PlanWords;
  readonly forms: FrontMatterOptions;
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
  const gains: Quad[] = [];
  const isOut = (file: string): boolean => notRead.some((folder) => file.startsWith(folder));
  const files = [...past.files.keys()].filter(
    (file) => mayHoldPlan(file) && !isOut(file) && !isGoalFile(file, today.checkout.plansFolder),
  );
  const held = textsThen(past, files);
  if (!held.ok) {
    return held;
  }
  const isInFolder = (file: string): boolean =>
    file.startsWith(today.checkout.plansFolder) && isPlanFile(posix.basename(file));
  const pages = pagesThen(held.value, isInFolder, words);
  if (!pages.ok) {
    return unreadable(today, past, pages.error);
  }
  for (const [file, { text, gains: inFile }] of pages.value) {
    const told = isInFolder(file) ? 'plan' : tellPlan(text, words);
    if (told !== undefined) {
      texts.set(file, text);
      gains.push(...inFile);
    }
    if (told !== undefined && told !== 'plan') {
      untold.set(file, noKnownType(told));
    }
  }
  return ok({ texts, untold, gains });
}

/** Count the plans that main had in each folder that is left to another check today. */
function countLeft(
  past: Past,
  today: Today,
  words: PlanWords,
): Result<OnMain['leftToAnother'], CouldNotRunError> {
  const folders = today.lists.left_to_another_check.map(({ folder }) => folder);
  const files = [...past.files.keys()].filter(
    (file) => mayHoldPlan(file) && folders.some((folder) => file.startsWith(folder)),
  );
  const held = textsThen(past, files);
  if (!held.ok) {
    return held;
  }
  const plans = plansThere(held.value, words);
  return plans.ok
    ? ok(
        new Map(
          folders.map((folder) => [
            folder,
            plans.value.filter((file) => file.startsWith(folder)).length,
          ]),
        ),
      )
    : unreadable(today, past, plans.error);
}

/** Refuse a plan of main that is still there, in a folder that is not read now: no rule would see that it went. */
function refuseHidden(
  moved: Past['moved'],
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
): Promise<Result<Omit<OnMain, 'isMainItself' | 'goals'>, CouldNotRunError>> {
  const lists = listsThen(past, today);
  if (!lists.ok) {
    return lists;
  }
  const plans = plansThen(past, today, foldersNotRead(lists.value.used), words);
  if (!plans.ok) {
    return plans;
  }
  const before = new Set(plans.value.texts.keys());
  // Where git says that a file was moved, that stands.
  const moved = new Map([...inAnotherForm(before, new Set(today.texts.keys())), ...past.moved]);
  const hidden = refuseHidden(moved, today, before);
  if (!hidden.ok) {
    return hidden;
  }
  const left = countLeft(past, today, words);
  if (!left.ok) {
    return left;
  }
  const graph = await graphThen(past, today, plans.value, forms);
  if (!graph.ok) {
    return graph;
  }
  const ids = idsIn(graph.value, forms);
  const moves = [...moved].flatMap(([then, now]) => {
    const id = ids.get(then);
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

/** What is known of main where it begins with the commit that is checked out. */
const nothingOnMain = (repository: string, isMainItself: boolean): OnMain => ({
  repository,
  commit: undefined,
  isMainItself,
  lists: undefined,
  leftToAnother: new Map(),
  ids: new Map(),
  graph: NOTHING,
  goals: [],
});

/** Read what main held of a repository, or say why it cannot be told. */
export async function readMain(
  today: Today,
  { against, runGit, ...reading }: Reading,
): Promise<Result<OnMain, CouldNotRunError>> {
  const compared = { top: today.checkout.top, against, runGit };
  const found = commitOfMain(compared);
  if (!found.ok) {
    return found;
  }
  const { commit, isMainItself } = found.value;
  if (commit === undefined) {
    return ok(nothingOnMain(today.repository, isMainItself));
  }
  const past = pastOf(compared, commit);
  if (!past.ok) {
    return past;
  }
  const goals = goalsThen(past.value, today.repository, today.checkout.plansFolder);
  if (!goals.ok) {
    return goals;
  }
  const held = await readPast(past.value, today, reading);
  return held.ok ? ok({ ...held.value, isMainItself, goals: goals.value }) : held;
}
