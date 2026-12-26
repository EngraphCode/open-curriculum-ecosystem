/**
 * Everything that a check of plans is made over: the plans with the ids that they had, the decision
 * records, what each repository says of itself, and the checkouts in which the files that plans name
 * are looked for.
 *
 * @packageDocumentation
 */

import { ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import type { CouldNotRunError } from './command-result.js';
import { placesIn, type PlaceFinder } from './find-places.js';
import { idsBefore } from './id-before.js';
import type { ReadLists } from './print-lists.js';
import type { Asked } from './read-flags.js';
import { checkoutOf, readLists, type Sources } from './read-lists.js';
import { readRecords } from './read-records.js';
import { readRoots, type PlanSet, type Root } from './read-roots.js';

export interface Gathered {
  readonly plans: PlanSet;
  readonly places: PlaceFinder;
  readonly lists: readonly ReadLists[];
}

/** Give each plan the id that its file had. */
function withIdsBefore(
  plans: PlanSet['plans'],
  roots: readonly Root[],
  against: string,
  runGit: GitRunner,
): Result<PlanSet['plans'], CouldNotRunError> {
  const before = new Map<string, ReadonlyMap<string, string>>();
  for (const { repository, folder } of roots) {
    const ids = idsBefore(folder, against, runGit);
    if (!ids.ok) {
      return ids;
    }
    before.set(repository, ids.value);
  }
  return ok(
    plans.map((plan) => {
      const idBefore = before.get(plan.repository)?.get(plan.path);
      return idBefore === undefined ? plan : { ...plan, idBefore };
    }),
  );
}

/** What each root gives beside its plans. */
interface Beside {
  /** The top folder of the checkout of each repository. */
  readonly checkouts: ReadonlyMap<string, string>;
  readonly lists: readonly ReadLists[];
}

/** Read what each root gives beside its plans. */
async function readBeside(
  roots: readonly Root[],
  sources: Sources,
): Promise<Result<Beside, CouldNotRunError>> {
  const checkouts = new Map<string, string>();
  const lists: ReadLists[] = [];
  for (const root of roots) {
    const checkout = checkoutOf(root, sources);
    if (!checkout.ok) {
      return checkout;
    }
    const read = await readLists(root, checkout.value, sources);
    if (!read.ok) {
      return read;
    }
    checkouts.set(root.repository, checkout.value.top);
    lists.push(read.value);
  }
  return ok({ checkouts, lists });
}

/** Read all that is asked for. Nothing is judged while any of it is missing. */
export async function gather(
  asked: Pick<Asked, 'roots' | 'files' | 'records'>,
  sources: Sources,
): Promise<Result<Gathered, CouldNotRunError>> {
  const { against, fileSystem, runGit } = sources;
  const read = await readRoots(asked.roots, fileSystem);
  if (!read.ok) {
    return read;
  }
  const records = await readRecords(asked.records, fileSystem);
  if (!records.ok) {
    return records;
  }
  const beside = await readBeside(asked.roots, sources);
  if (!beside.ok) {
    return beside;
  }
  const plans = withIdsBefore(read.value.plans, asked.roots, against, runGit);
  if (!plans.ok) {
    return plans;
  }
  const { checkouts, lists } = beside.value;
  const given = asked.files.map(({ repository, folder }) => [repository, folder] as const);
  return ok({
    plans: {
      repositories: read.value.repositories,
      plans: plans.value,
      records: records.value,
    },
    places: placesIn(new Map([...checkouts, ...given]), fileSystem),
    lists,
  });
}
