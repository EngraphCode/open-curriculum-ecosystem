/**
 * The one way in which the plans of repositories are found, for the check and for the stamp alike.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import type { GoalFile } from './goals/read-goals.js';
import { checkoutOf, readCheckout, type FromCheckout, type Sources } from './read-lists.js';
import { readRoots, type Checkout, type Root } from './read-roots.js';
import { allUnread } from './unread.js';

/** A repository with every plan that its checkout holds, wherever it lies. */
export interface PlansOfRepository extends FromCheckout {
  readonly repository: string;
  readonly checkout: Checkout;
  /** Its files of goals, each by its path from the top. */
  readonly goals: readonly GoalFile[];
}

/**
 * Find every plan of each root and of the checkout that holds it. A root that is in no checkout is
 * refused, since a plan beside it could not be seen. What cannot be read as a plan is given with why.
 */
export async function findEveryPlan(
  roots: readonly Root[],
  sources: Sources,
): Promise<Result<readonly PlansOfRepository[], CouldNotRunError>> {
  const read = await readRoots(roots, sources.fileSystem, sources.words.page);
  if (!read.ok) {
    return read;
  }
  const all: PlansOfRepository[] = [];
  for (const root of roots) {
    const checkout = checkoutOf(root, sources);
    if (!checkout.ok) {
      return checkout;
    }
    const fromTop = <T extends { readonly repository: string; readonly path: string }>(
      some: readonly T[],
    ): readonly T[] =>
      some
        .filter(({ repository }) => repository === root.repository)
        .map((one) => ({ ...one, path: posix.join(checkout.value.plansFolder, one.path) }));
    const inFolder = {
      files: fromTop(read.value.plans),
      unread: fromTop(read.value.unread),
      goals: fromTop(read.value.goals),
    };
    const found = await readCheckout(root, checkout.value, inFolder, sources);
    if (!found.ok) {
      return found;
    }
    all.push({
      ...found.value,
      repository: root.repository,
      checkout: checkout.value,
      goals: inFolder.goals,
    });
  }
  return ok(all);
}

/**
 * Find every plan as {@link findEveryPlan} does, for one who judges them together. Where any cannot be
 * read there is none, since the others would be judged as if they were all: the error names each.
 */
export async function readEveryPlan(
  roots: readonly Root[],
  sources: Sources,
): Promise<Result<readonly PlansOfRepository[], CouldNotRunError>> {
  const found = await findEveryPlan(roots, sources);
  const unread = found.ok ? allUnread(found.value.flatMap((one) => one.unread)) : undefined;
  return unread === undefined ? found : err(unread);
}
