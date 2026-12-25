/**
 * Everything that a check of plans is made over: the plans with the ids that they had, the decision
 * records, and the checkouts in which the files that they name are looked for.
 *
 * @packageDocumentation
 */

import { ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import type { CouldNotRunError } from './command-result.js';
import type { PlanFileSystem } from './file-system.js';
import { placesIn, type PlaceFinder } from './find-places.js';
import { idsBefore } from './id-before.js';
import type { Asked } from './read-flags.js';
import { readRecords } from './read-records.js';
import { readRoots, type PlanSet, type Root } from './read-roots.js';

export interface Gathered {
  readonly plans: PlanSet;
  readonly places: PlaceFinder;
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

/** The checkout of each repository: that of its root, or the one that was given. */
function checkoutsOf(
  { roots, files }: Pick<Asked, 'roots' | 'files'>,
  runGit: GitRunner,
): ReadonlyMap<string, string> {
  const found = roots.flatMap(({ repository, folder }): readonly (readonly [string, string])[] => {
    const top = runGit(['rev-parse', '--show-toplevel'], folder);
    return top.ok ? [[repository, top.value.trim()]] : [];
  });
  return new Map([
    ...found,
    ...files.map(({ repository, folder }) => [repository, folder] as const),
  ]);
}

/** Read all that is asked for. Nothing is judged while any of it is missing. */
export async function gather(
  asked: Pick<Asked, 'roots' | 'files' | 'records' | 'against'>,
  fileSystem: PlanFileSystem,
  runGit: GitRunner,
): Promise<Result<Gathered, CouldNotRunError>> {
  const read = await readRoots(asked.roots, fileSystem);
  if (!read.ok) {
    return read;
  }
  const records = await readRecords(asked.records, fileSystem);
  if (!records.ok) {
    return records;
  }
  const plans = withIdsBefore(read.value.plans, asked.roots, asked.against, runGit);
  return plans.ok
    ? ok({
        plans: {
          repositories: read.value.repositories,
          plans: plans.value,
          records: records.value,
        },
        places: placesIn(checkoutsOf(asked, runGit), fileSystem),
      })
    : plans;
}
