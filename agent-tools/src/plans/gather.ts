/**
 * Everything that a check of plans is made over: the plans, wherever they lie, with the ids that they had, the decision
 * records, what each repository says of itself, and the checkouts in which the files that plans name
 * are looked for.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { placesIn, type PlaceFinder } from './find-places.js';
import { readMain, type OnMain, type Reading } from './main-plans.js';
import { refuseOneIdTwice } from './one-id-on-main.js';
import type { ReadLists } from './print-lists.js';
import type { Asked } from './read-flags.js';
import { checkoutOf, readCheckout, type Sources as TodaysSources } from './read-lists.js';
import { readRecords } from './read-records.js';
import { fromPlans, readRoots, type PlanSet, type Root } from './read-roots.js';

/** What today's plans and those of main are read from. */
type Sources = TodaysSources & Reading;

export interface Gathered {
  readonly plans: PlanSet;
  readonly places: PlaceFinder;
  readonly lists: readonly ReadLists[];
  /** What main held of each repository. */
  readonly main: readonly OnMain[];
}

/** A repository with its plans, those of its folder of plans and those that lie elsewhere. */
interface Read {
  readonly repository: string;
  readonly top: string;
  readonly lists: ReadLists;
  readonly plans: PlanSet['plans'];
  readonly main: OnMain;
}

/** Read what the checkout of a root holds beside the plans in its folder of plans, and put all its plans together. */
async function readAround(
  root: Root,
  inFolder: PlanSet['plans'],
  sources: Sources,
): Promise<Result<Read, CouldNotRunError>> {
  const checkout = checkoutOf(root, sources);
  if (!checkout.ok) {
    return checkout;
  }
  const { top, plansFolder } = checkout.value;
  const { repository } = root;
  const isRead = new Set(inFolder.map(({ path }) => posix.join(plansFolder, path)));
  const found = await readCheckout(root, checkout.value, isRead, sources);
  if (!found.ok) {
    return found;
  }
  const { lists, elsewhere, texts } = found.value;
  const ofFolder = inFolder.map(({ path, text }) => ({
    path: posix.join(plansFolder, path),
    text,
  }));
  const main = await readMain(
    {
      repository,
      checkout: checkout.value,
      lists: lists.lists,
      texts: new Map([...ofFolder, ...texts].map(({ path, text }) => [path, text])),
    },
    sources,
  );
  if (!main.ok) {
    return main;
  }
  const { folders, ids } = main.value;
  const plans = [...ofFolder, ...elsewhere].map(({ path, text }) => {
    const plan = { repository, path: fromPlans(checkout.value, path), text };
    const idBefore = ids.get(plan.path);
    return idBefore === undefined ? plan : { ...plan, idBefore };
  });
  return ok({ repository, top, lists: { ...lists, onMain: folders }, plans, main: main.value });
}

/** Read all that is asked for. Nothing is judged while any of it is missing. */
export async function gather(
  asked: Pick<Asked, 'files' | 'records'> & { readonly roots: readonly Root[] },
  sources: Sources,
): Promise<Result<Gathered, CouldNotRunError>> {
  const { fileSystem } = sources;
  const inFolders = await readRoots(asked.roots, fileSystem);
  if (!inFolders.ok) {
    return inFolders;
  }
  const records = await readRecords(asked.records, fileSystem);
  if (!records.ok) {
    return records;
  }
  const all: Read[] = [];
  for (const root of asked.roots) {
    const own = inFolders.value.plans.filter(({ repository }) => repository === root.repository);
    const read = await readAround(root, own, sources);
    if (!read.ok) {
      return read;
    }
    all.push(read.value);
  }
  const apart = refuseOneIdTwice(all.map(({ main }) => main));
  if (!apart.ok) {
    return apart;
  }
  const checkouts = new Map([
    ...all.map(({ repository, top }) => [repository, top] as const),
    ...asked.files.map(({ repository, folder }) => [repository, folder] as const),
  ]);
  return ok({
    plans: {
      repositories: inFolders.value.repositories,
      plans: all.flatMap(({ plans }) => plans),
      records: records.value,
      main: all.map(({ main }) => main.graph),
    },
    places: placesIn(checkouts, fileSystem),
    lists: all.map(({ lists }) => lists),
    main: all.map(({ main }) => main),
  });
}
