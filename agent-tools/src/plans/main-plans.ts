/**
 * What stood on main: the one place that reads it. Its plans are found by the rule by which those
 * of today are found, with the lists as they stood there, and go through the same loader.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { FrontMatterGraph, FrontMatterOptions } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { isMarkdown, tellPlan } from './find-plans.js';
import { commitOfMain, type Compared } from './main-commit.js';
import { pastOf, textsThen, type Past } from './main-files.js';
import {
  ANOTHER_COMMIT,
  graphThen,
  idsIn,
  noKnownType,
  NOTHING,
  type PlansThen,
} from './main-graph.js';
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
  /** The repositories that its list named, or nothing where main had no lists there, and those of today are used. */
  readonly readWith: readonly string[] | undefined;
  /** Every folder that its lists named. */
  readonly folders: ReadonlySet<string>;
  /** The id that a file had there, by its path now from the folder of plans, also where it was moved. */
  readonly ids: ReadonlyMap<string, string>;
  /** What its plans say, as far as today's form can hold it. */
  readonly graph: FrontMatterGraph;
}

/**
 * The lists as they stood. Main has none until the change that brings them is merged. Until then no
 * plan there was read by this check, and the lists of that change say which ones are to be.
 */
function listsThen(
  past: Past,
  { repository, lists }: Today,
): Result<{ readonly lists: PlanLists } & Pick<OnMain, 'folders' | 'readWith'>, CouldNotRunError> {
  if (!past.files.has(LIST_PATH)) {
    return ok({ lists, folders: new Set(), readWith: undefined });
  }
  const read = textsThen(past, [LIST_PATH]);
  if (!read.ok) {
    return read;
  }
  const then = readPlanLists(`${repository}/${LIST_PATH}`, read.value.get(LIST_PATH) ?? '');
  return then.ok
    ? ok({
        lists: then.value,
        folders: new Set(foldersNotRead(then.value)),
        readWith: then.value.read_with,
      })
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
  const plans = plansThen(past, today, foldersNotRead(lists.value.lists), words);
  if (!plans.ok) {
    return plans;
  }
  const hidden = refuseHidden(past, today, plans.value.texts.keys());
  if (!hidden.ok) {
    return hidden;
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
  const { folders, readWith } = lists.value;
  return ok({
    repository: today.repository,
    commit: past.commit,
    readWith,
    folders,
    ids: new Map([...ids, ...moves]),
    graph: graph.value,
  });
}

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
    return ok({
      repository: today.repository,
      commit,
      isMainItself,
      readWith: undefined,
      folders: new Set(),
      ids: new Map(),
      graph: NOTHING,
    });
  }
  const past = pastOf(compared, commit);
  if (!past.ok) {
    return past;
  }
  const held = await readPast(past.value, today, reading);
  return held.ok ? ok({ ...held.value, isMainItself }) : held;
}
