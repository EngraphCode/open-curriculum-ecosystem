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
import { placesIn, type PlaceFinder } from './find-places.js';
import { readMain, type Reading } from './main-plans.js';
import type { OnMain } from './on-main.js';
import { eachIdOnce } from './one-id-on-main.js';
import { foldersNotRead } from './plan-lists.js';
import type { ReadLists } from './print-lists.js';
import type { Asked } from './read-flags.js';
import type { Sources as TodaysSources } from './read-lists.js';
import { readRecords } from './read-records.js';
import { readRequests } from './read-requests.js';
import { planIn, type PlanSet, type Root } from './read-roots.js';

/** What today's plans and those of main are read from. */
type Sources = TodaysSources & Reading;

export interface Gathered {
  readonly plans: PlanSet;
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
  /** Each request of its register. */
  readonly requests: PlanSet['records'];
  readonly main: OnMain;
}

/** Whether a run over these roots may find no plan: that of a repository over its own. */
export const mayHaveNone = (roots: readonly Root[]): boolean =>
  roots.every(({ inCheckout }) => inCheckout !== undefined);

/** Read what main held of a repository, and give each plan the id that it had there. */
async function withMain(
  found: PlansOfRepository,
  sources: Sources,
  hasNoPlans: boolean,
): Promise<Result<Read, CouldNotRunError>> {
  const { repository, checkout, lists } = found;
  const texts = new Map(found.texts.map(({ path, text }) => [path, text]));
  const today = { repository, checkout, lists: lists.lists, texts, hasNoPlans };
  const main = await readMain(today, sources);
  if (!main.ok) {
    return main;
  }
  const { top } = checkout;
  const requests = await readRequests({ repository, top, lists: lists.lists }, sources.fileSystem);
  if (!requests.ok) {
    return requests;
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
  return ok({ repository, top, lists: read, plans, requests: requests.value, main: main.value });
}

/** Read all that is asked for. Nothing is judged while any of it is missing. */
export async function gather(
  asked: Pick<Asked, 'files' | 'records'> & { readonly roots: readonly Root[] },
  sources: Sources,
): Promise<Result<Gathered, CouldNotRunError>> {
  const { fileSystem } = sources;
  const found = await findEveryPlan(asked.roots, sources);
  if (!found.ok) {
    return found;
  }
  const records = await readRecords(asked.records, sources);
  if (!records.ok) {
    return records;
  }
  const hasNoPlans =
    mayHaveNone(asked.roots) && found.value.every(({ plans }) => plans.length === 0);
  const all: Read[] = [];
  for (const one of found.value) {
    const read = await withMain(one, sources, hasNoPlans);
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
      records: [...records.value, ...all.flatMap(({ requests }) => requests)],
      registers: all.flatMap(({ repository, lists: { lists } }) =>
        lists.register_of_requests === undefined ? [] : [repository],
      ),
      main: onMain.value,
    },
    places: placesIn(checkouts, fileSystem),
    lists: all.map(({ lists }) => lists),
    main: all.map(({ main }) => main),
  });
}
