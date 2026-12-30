/**
 * What stood on main, put together for one repository. Its plans are found with the lists as they stood
 * there, and go through the same loader as those of today.
 *
 * @packageDocumentation
 */

import type { FrontMatterOptions } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { commitOfMain, type Compared } from './main-commit.js';
import { pastOf, textsThen, type Past } from './main-files.js';
import { filesThen, type Today } from './main-found.js';
import { graphThen, idsIn, NOTHING, unreadable } from './main-graph.js';
import { inAnotherForm, mayHoldPlan, plansThere } from './main-pages.js';
import type { OnMain } from './on-main.js';
import { foldersNotRead, LIST_PATH } from './plan-lists.js';
import type { PlanWords } from './plan-words.js';
import { onOneLine } from './print.js';

/** What a file on main is known for a plan by, and read with. */
export interface Reading extends Omit<Compared, 'top'> {
  readonly words: PlanWords;
  readonly forms: FrontMatterOptions;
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
): Promise<Result<Omit<OnMain, 'isMainItself'>, CouldNotRunError>> {
  const files = filesThen(past, today, words);
  if (!files.ok) {
    return files;
  }
  const { lists, goals, plans } = files.value;
  const before = new Set(plans.texts.keys());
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
  const graph = await graphThen(past, today, plans, forms);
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
    lists: lists.lists,
    leftToAnother: left.value,
    ids: new Map([...ids, ...moves]),
    graph: graph.value,
    goals,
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
  const held = await readPast(past.value, today, reading);
  return held.ok ? ok({ ...held.value, isMainItself }) : held;
}
