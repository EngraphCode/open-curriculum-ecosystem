/**
 * Which files of main are read, and as what: its lists, its files of goals, and its plans, which are
 * found by the rule by which those of today are.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, map, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import type { WithEntries } from './file-system.js';
import { tellPlan } from './find-plans.js';
import { isGoalFile } from './goals/goal-files.js';
import { goalsThen } from './goals/goals-on-main.js';
import type { GoalFileThen } from './goals/read-goals.js';
import { textsThen, type Past } from './main-files.js';
import { noKnownType, type PlansThen } from './main-graph.js';
import { mayHoldPlan, pagesThen } from './main-pages.js';
import type { OnMain } from './on-main.js';
import {
  HOME_OF_PLANS,
  isNotRead,
  LIST_PATH,
  readListsOnMain,
  type PlanLists,
} from './plan-lists.js';
import type { PlanWords } from './plan-words.js';
import { isPlanFile, type Checkout } from './read-roots.js';
import { isTurtle } from './turtle-page.js';

/** A repository as it stands today, whose past is asked for. */
export interface Today {
  readonly repository: string;
  readonly checkout: Checkout;
  readonly lists: PlanLists;
  /** The text of every Markdown file as it is now, and of the page of every plan in Turtle, by its path from the top. */
  readonly texts: ReadonlyMap<string, string>;
  /** The path of every file that is there and cannot be read as a plan. */
  readonly unread: readonly string[];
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
  const then = readListsOnMain(`${repository}/${LIST_PATH}`, read.value.get(LIST_PATH) ?? '');
  return then.ok
    ? ok({ used: then.value, lists: then.value })
    : err({
        name: 'bad-lists-on-main',
        message: `${then.error.message}. That is how it stood on main at ${past.commit}, so it cannot be told which plans main had.`,
      });
}

/**
 * Every plan that main had, and every file that may be one under a type that is no longer known.
 *
 * @param isOut - whether a file is no plan that is judged: one in a folder that is left out, or one of goals
 */
function plansThen(
  past: Past,
  today: Today,
  isOut: (file: string) => boolean,
  words: PlanWords,
): Result<PlansThen, CouldNotRunError> {
  const texts = new Map<string, string>();
  const untold = new Map<string, string>();
  const beside = new Map<string, Required<WithEntries>>();
  const files = [...past.files.keys()].filter((file) => mayHoldPlan(file) && !isOut(file));
  const held = textsThen(past, files);
  if (!held.ok) {
    return held;
  }
  const isInFolder = (file: string): boolean =>
    file.startsWith(today.checkout.plansFolder) && isPlanFile(posix.basename(file));
  const { pages, faults } = pagesThen(held.value, isInFolder, words);
  for (const [file, { text, setAside, gains }] of pages) {
    const told = isInFolder(file) ? 'plan' : tellPlan(text, words);
    if (told !== undefined) {
      texts.set(file, text);
      beside.set(file, { setAside, gains });
    }
    if (told !== undefined && told !== 'plan') {
      untold.set(file, noKnownType(told));
    }
  }
  const unread = [...faults].map(([file, why]) => ({ path: file, why }));
  return ok({ texts, untold, beside, unread });
}

/** What one commit of main held, by the kinds of file. */
interface FilesThen {
  readonly lists: ListsThen;
  readonly goals: readonly GoalFileThen[];
  readonly plans: PlansThen;
}

/** Read the lists of one commit of main, and by them its files of goals and its plans. */
export function filesThen(
  past: Past,
  today: Today,
  words: PlanWords,
): Result<FilesThen, CouldNotRunError> {
  const lists = listsThen(past, today);
  if (!lists.ok) {
    return lists;
  }
  const { plansFolder } = today.checkout;
  const goals = goalsThen(past, today.repository, plansFolder);
  if (!goals.ok) {
    return goals;
  }
  // A page that now lies where none is read is no plan of main either, so none is missed. What main had as
  // Turtle is a plan of today's form, and going there does not take it out. Nor is a page that lay in
  // no folder of plans, of today's or of an older one, a plan that now has the ending of a template or a case.
  const isAmongPlans = (file: string): boolean =>
    file.startsWith(HOME_OF_PLANS) || file.startsWith(plansFolder);
  const isOut = (file: string): boolean => {
    const now = past.moved.get(file) ?? file;
    return (
      isGoalFile(file, plansFolder) ||
      (isNotRead(now) && !isTurtle(file)) ||
      (!mayHoldPlan(now) && !isAmongPlans(file))
    );
  };
  return map(plansThen(past, today, isOut, words), (plans) => ({
    lists: lists.value,
    goals: goals.value,
    plans,
  }));
}
