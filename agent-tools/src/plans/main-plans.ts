/**
 * What stood on main, put together for one repository. Its plans are found with the lists as they stood
 * there, and go through the same loader as those of today.
 *
 * @packageDocumentation
 */

import type { FrontMatterOptions } from '@oaknational/graph-ingest/front-matter';
import { ok, type Result } from '@oaknational/result';

import type { Compared } from './ask-of-main.js';
import type { CouldNotRunError } from './command-result.js';
import type { PlanFileSystem } from './file-system.js';
import { commitOfMain } from './main-commit.js';
import { pastOf, type Past } from './main-files.js';
import { filesThen, type Today } from './main-found.js';
import { graphThen, idsIn, NOTHING } from './main-graph.js';
import { nowTurtle } from './main-pages.js';
import { unreadOnMain } from './main-unread.js';
import type { OnMain } from './on-main.js';
import type { PlanWords } from './plan-words.js';

/** What a file on main is known for a plan by, and read with. */
export interface Reading extends Omit<Compared, 'top'> {
  /** The disk that holds the checkout, and what git writes beside it of a merge that waits. */
  readonly fileSystem: PlanFileSystem;
  readonly words: PlanWords;
  readonly forms: FrontMatterOptions;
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
  const now = new Set([...today.texts.keys(), ...today.unread]);
  // Where git says that a file was moved, that stands.
  const moved = new Map([...nowTurtle(before, now), ...past.moved]);
  const loaded = await graphThen(today, plans, forms);
  if (!loaded.ok) {
    return loaded;
  }
  const { graph, unread } = loaded.value;
  const ids = idsIn(graph, forms);
  const moves = [...moved].flatMap(([from, to]) => {
    const id = ids.get(from);
    return id === undefined ? [] : [[to, id] as const];
  });
  return ok({
    repository: today.repository,
    commit: past.commit,
    lists: lists.lists,
    ids: new Map([...ids, ...moves]),
    graph,
    goals,
    unread: unread.map((one) => unreadOnMain(past, one, { moved, now })),
  });
}

/** What is known of main where it begins with the commit that is checked out. */
const nothingOnMain = (repository: string, isMainItself: boolean): OnMain => ({
  repository,
  commit: undefined,
  isMainItself,
  lists: undefined,
  ids: new Map(),
  graph: NOTHING,
  goals: [],
  unread: [],
});

/** Read what main held of a repository, or say why it cannot be told. */
export async function readMain(
  today: Today,
  { against, runGit, fileSystem, ...reading }: Reading,
): Promise<Result<OnMain, CouldNotRunError>> {
  const compared = { top: today.checkout.top, against, runGit };
  const found = await commitOfMain(compared, fileSystem);
  if (!found.ok) {
    return found;
  }
  const { commit, stood } = found.value;
  const isMainItself = stood === 'before-merge';
  if (commit === undefined) {
    return ok(nothingOnMain(today.repository, isMainItself));
  }
  const past = pastOf(compared, commit, stood);
  if (!past.ok) {
    return past;
  }
  const held = await readPast(past.value, today, reading);
  return held.ok ? ok({ ...held.value, isMainItself }) : held;
}
