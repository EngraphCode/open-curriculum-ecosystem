/**
 * What is said of main where a repository holds no plan, and the commit to compare it with cannot be told.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import type { NoCommit } from './main-commit.js';
import { NOTHING } from './main-graph.js';
import type { OnMain } from './main-plans.js';

/** What is known of main where no commit of it was read. */
export const nothingOnMain = (
  repository: string,
  isMainItself: boolean,
  notCompared?: string,
): OnMain => ({
  repository,
  commit: undefined,
  isMainItself,
  lists: undefined,
  leftToAnother: new Map(),
  ids: new Map(),
  graph: NOTHING,
  ...(notCompared !== undefined && { notCompared }),
});

/**
 * Say that there is nothing to compare, for a repository with no plan. Where the branch left main at
 * several commits, each of them is read, and one that had a plan is refused as it is with plans here:
 * that plan is gone. Where no commit can be read, that no plan is here decides, and it is said.
 */
export function withoutPlans(
  repository: string,
  why: NoCommit,
  hadPlans: (commit: string) => Result<boolean, CouldNotRunError>,
): Result<OnMain, CouldNotRunError> {
  const { name, bases = [] } = why;
  for (const base of bases) {
    const had = hadPlans(base);
    if (!had.ok) {
      return had;
    }
    if (had.value) {
      return err(why);
    }
  }
  const said =
    bases.length > 0
      ? 'nothing to compare, since no plan is here, and main had none where the branch left it'
      : `nothing to compare, since no plan is here. Main could not be read (${name}), so it is not known whether it had one`;
  return ok(nothingOnMain(repository, false, said));
}
