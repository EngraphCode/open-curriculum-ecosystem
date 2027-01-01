/**
 * Everything that a check of plans is made over: the plans, wherever they lie, with the ids that they had, the decision
 * records, the requests of each register, what each repository says of itself, and the checkouts in which the files that plans name
 * are looked for.
 *
 * @packageDocumentation
 */

import { ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { readEveryPlan, type PlansOfRepository } from './every-plan.js';
import { placesIn, type PlaceFinder } from './find-places.js';
import type { GoalFile } from './goals/read-goals.js';
import type { GoalsOfRun } from './load-run.js';
import { readMain, type Reading } from './main-plans.js';
import type { OnMain } from './on-main.js';
import { eachIdOnce } from './one-id-on-main.js';
import { foldersNotRead } from './plan-lists.js';
import type { ReadRegisters } from './plan-line.js';
import type { ReadLists } from './print-lists.js';
import type { Asked } from './read-flags.js';
import type { Sources as TodaysSources } from './read-lists.js';
import { readRecords } from './read-records.js';
import { readRequests, type RequestsRead } from './read-requests.js';
import { planIn, type PlanSet, type Root } from './read-roots.js';

/** What today's plans and those of main are read from. */
type Sources = TodaysSources & Reading;

export interface Gathered extends ReadRegisters {
  readonly plans: PlanSet & GoalsOfRun;
  readonly places: PlaceFinder;
  readonly lists: readonly ReadLists[];
  /** What main held of each repository. */
  readonly main: readonly OnMain[];
}

/** A repository with its plans, and with what main held of it. */
interface Read {
  readonly repository: string;
  readonly top: string;
  readonly lists: ReadLists;
  readonly plans: PlanSet['plans'];
  /** Its requests, and the register that holds them. */
  readonly asked: RequestsRead;
  readonly main: OnMain;
  readonly goals: readonly GoalFile[];
}

/** Read what main held of a repository, and give each plan the id that it had there. */
async function withMain(
  found: PlansOfRepository,
  sources: Sources,
): Promise<Result<Read, CouldNotRunError>> {
  const { repository, checkout, lists } = found;
  const texts = new Map(found.texts.map(({ path, text }) => [path, text]));
  const today = { repository, checkout, lists: lists.lists, texts };
  const main = await readMain(today, sources);
  if (!main.ok) {
    return main;
  }
  const { top } = checkout;
  const asked = await readRequests({ repository, top, lists: lists.lists }, sources.fileSystem);
  if (!asked.ok) {
    return asked;
  }
  const { ids } = main.value;
  const then = main.value.lists;
  const folders = new Set(then === undefined ? [] : foldersNotRead(then));
  const plans = found.plans.map((file) => {
    const plan = planIn(repository, checkout, file);
    const idBefore = ids.get(plan.path);
    return idBefore === undefined ? plan : { ...plan, idBefore };
  });
  const read = { ...lists, onMain: folders, leftOnMain: main.value.leftToAnother };
  return ok({
    repository,
    top,
    lists: read,
    plans,
    asked: asked.value,
    main: main.value,
    goals: found.goals,
  });
}

/** Each folder of plans of a repository that is left to another check, with the repository before it. */
const leftOutOf = ({ repository, lists: { lists } }: Read): readonly string[] =>
  lists.left_to_another_check.map(({ folder }) => `${repository}/${folder}`);

/** The files of goals of every repository, today and on main. */
const goalsOf = (all: readonly Read[]): GoalsOfRun => ({
  goals: all.flatMap(({ goals }) => goals),
  goalsOnMain: all.flatMap(({ main }) => main.goals),
});

/** Read all that is asked for. Nothing is judged while any of it is missing. */
export async function gather(
  asked: Pick<Asked, 'files' | 'records'> & { readonly roots: readonly Root[] },
  sources: Sources,
): Promise<Result<Gathered, CouldNotRunError>> {
  const { fileSystem } = sources;
  const found = await readEveryPlan(asked.roots, sources);
  if (!found.ok) {
    return found;
  }
  const records = await readRecords(asked.records, sources);
  if (!records.ok) {
    return records;
  }
  const all: Read[] = [];
  for (const one of found.value) {
    const read = await withMain(one, sources);
    if (!read.ok) {
      return read;
    }
    all.push(read.value);
  }
  const onMain = await eachIdOnce(all, sources.forms);
  if (!onMain.ok) {
    return onMain;
  }
  const checkouts = new Map([
    ...all.map(({ repository, top }) => [repository, top] as const),
    ...asked.files.map(({ repository, folder }) => [repository, folder] as const),
  ]);
  return ok({
    plans: {
      repositories: all.map(({ repository }) => repository),
      plans: all.flatMap(({ plans }) => plans),
      records: [...records.value, ...all.flatMap(({ asked: { requests } }) => requests)],
      registers: all.flatMap(({ repository, lists: { lists } }) =>
        lists.register_of_requests === undefined ? [] : [repository],
      ),
      main: onMain.value,
      ...goalsOf(all),
    },
    places: placesIn(checkouts, fileSystem),
    lists: all.map(({ lists }) => lists),
    registers: all.flatMap(({ asked: { register } }) => register ?? []),
    withoutRegister: all.flatMap(({ repository, asked: { register } }) =>
      register === undefined ? [repository] : [],
    ),
    leftOut: all.flatMap(leftOutOf),
    main: all.map(({ main }) => main),
  });
}
