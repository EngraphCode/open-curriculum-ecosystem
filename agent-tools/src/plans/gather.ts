/**
 * Everything that a check of plans is made over: the plans, wherever they lie, with the ids that they had, the decision
 * records, the requests of each register, what each repository says of itself, and the checkouts in which the files that plans name
 * are looked for.
 *
 * @packageDocumentation
 */

import { ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { findEveryPlan, type PlansOfRepository } from './every-plan.js';
import { listCheckouts, placesIn, type PlaceFinder } from './find-places.js';
import { idKnownOf } from './find-plans.js';
import type { GoalFile } from './goals/read-goals.js';
import type { GoalsOfRun } from './load-run.js';
import { readMain, type Reading } from './main-plans.js';
import type { OnMain } from './on-main.js';
import { eachIdOnce } from './one-id-on-main.js';
import { LIST_PATH, PASSED_OVER } from './plan-lists.js';
import type { ReadRegisters } from './plan-line.js';
import type { ReadLists } from './print-lists.js';
import type { Asked } from './read-flags.js';
import type { Sources as TodaysSources } from './read-lists.js';
import { readRecords } from './read-records.js';
import { readRequests, type RequestsRead } from './read-requests.js';
import { fileOf } from './places.js';
import { planIn, type PlanSet, type Root } from './read-roots.js';
import type { UnreadIn } from './unread.js';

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
  /** Its files of today that cannot be read as a plan. */
  readonly unread: readonly UnreadIn[];
}

/** Read what main held of a repository, and give each plan the id that it had there. */
async function withMain(
  found: PlansOfRepository,
  sources: Sources,
): Promise<Result<Read, CouldNotRunError>> {
  const { repository, checkout, lists } = found;
  const texts = new Map(found.texts.map(({ path, text }) => [path, text]));
  const unreadToday = found.unread.map(({ path }) => path);
  const today = { repository, checkout, lists: lists.lists, texts, unread: unreadToday };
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
  const plans = found.plans.map((file) => {
    const plan = planIn(repository, checkout, file);
    const idBefore = ids.get(plan.path);
    return idBefore === undefined ? plan : { ...plan, idBefore };
  });
  const unread = found.unread.map((one) => {
    const idBefore = idKnownOf(one, ids.get(one.path), sources.words);
    return { ...planIn(repository, checkout, one), ...(idBefore !== undefined && { idBefore }) };
  });
  return ok({
    repository,
    top,
    lists,
    plans,
    unread,
    asked: asked.value,
    main: main.value,
    goals: found.goals,
  });
}

/** The folder of plans of a repository that is passed over, where it holds any, with the repository before it. */
const leftOutOf = ({ repository, lists: { passedOver } }: Read): readonly string[] =>
  passedOver === 0 ? [] : [`${repository}/${PASSED_OVER}`];

/** The files of goals of every repository, today and on main. */
const goalsOf = (all: readonly Read[]): GoalsOfRun => ({
  goals: all.flatMap(({ goals }) => goals),
  goalsOnMain: all.flatMap(({ main }) => main.goals),
});

/** A file by its name, whichever way the disk or git spells its accents. */
const nameOf = (file: Pick<UnreadIn, 'repository' | 'path'>): string =>
  fileOf(file).normalize('NFC');

/** The files of a repository that were found before its records: its plans, those that cannot be read, and its goals, lists and register. */
const foundBefore = ({
  repository,
  plans,
  unread,
  goals,
  lists: { lists },
}: Read): readonly string[] =>
  [
    ...[...plans, ...unread, ...goals].map(({ path }) => path),
    LIST_PATH,
    ...(lists.register_of_requests === undefined ? [] : [lists.register_of_requests]),
  ].map((path) => nameOf({ repository, path }));

/** What is no record in the folders of records, but for what was found as something else, or told, before. */
function unreadRecords(all: readonly Read[], ofRecords: readonly UnreadIn[]): readonly UnreadIn[] {
  const known = new Set(all.flatMap(foundBefore));
  return ofRecords.filter((one) => !known.has(nameOf(one)));
}

/** What cannot be read as a plan in every repository, or as a record, today and on main. */
const unreadOf = (
  all: readonly Read[],
  ofRecords: readonly UnreadIn[],
): Pick<PlanSet, 'unread' | 'unreadOnMain'> => ({
  unread: [...all.flatMap(({ unread }) => unread), ...unreadRecords(all, ofRecords)],
  unreadOnMain: all.flatMap(({ repository, main }) =>
    main.unread.map((one) => ({ repository, ...one })),
  ),
});

/** The top of the checkout of each repository in which the files that plans name are looked for. */
const topsOf = (all: readonly Read[], files: Asked['files']): ReadonlyMap<string, string> =>
  new Map([
    ...all.map(({ repository, top }) => [repository, top] as const),
    ...files.map(({ repository, folder }) => [repository, folder] as const),
  ]);

/** Look for the files that plans name in those checkouts, once git has listed what each holds. */
function finderOver(
  tops: ReadonlyMap<string, string>,
  { fileSystem, words, runGit }: Sources,
): Result<PlaceFinder, CouldNotRunError> {
  const checkouts = listCheckouts(tops, runGit);
  return checkouts.ok ? ok(placesIn(checkouts.value, fileSystem, words, runGit)) : checkouts;
}

/** The plans of every repository as one set, with the records, and with what main held of them. */
const planSetOf = (
  all: readonly Read[],
  { records, unread }: Pick<PlanSet, 'records'> & { readonly unread: readonly UnreadIn[] },
  main: PlanSet['main'],
): Gathered['plans'] => ({
  repositories: all.map(({ repository }) => repository),
  plans: all.flatMap(({ plans }) => plans),
  records: [...records, ...all.flatMap(({ asked: { requests } }) => requests)],
  registers: all.flatMap(({ repository, lists: { lists } }) =>
    lists.register_of_requests === undefined ? [] : [repository],
  ),
  main,
  ...goalsOf(all),
  ...unreadOf(all, unread),
});

/**
 * Read all that is asked for. A file that cannot be read as a plan is given with why, beside the others.
 * Nothing is judged while a list of repositories, a register of requests or git does not give what it holds.
 */
export async function gather(
  asked: Pick<Asked, 'files' | 'records'> & { readonly roots: readonly Root[] },
  sources: Sources,
): Promise<Result<Gathered, CouldNotRunError>> {
  const found = await findEveryPlan(asked.roots, sources);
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
  const places = finderOver(topsOf(all, asked.files), sources);
  if (!places.ok) {
    return places;
  }
  return ok({
    plans: planSetOf(all, records.value, onMain.value),
    places: places.value,
    lists: all.map(({ lists }) => lists),
    registers: all.flatMap(({ asked: { register } }) => register ?? []),
    withoutRegister: all.flatMap(({ repository, asked: { register } }) =>
      register === undefined ? [repository] : [],
    ),
    leftOut: all.flatMap(leftOutOf),
    main: all.map(({ main }) => main),
  });
}
