/**
 * The one way in which the plans of repositories are found, for the check and for the stamp alike.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { checkoutOf, readCheckout, type FromCheckout, type Sources } from './read-lists.js';
import { readRoots, type Checkout, type Root } from './read-roots.js';

/** A repository with every plan that its checkout holds, wherever it lies. */
export interface PlansOfRepository extends FromCheckout {
  readonly repository: string;
  readonly checkout: Checkout;
}

/**
 * Find every plan of each root and of the checkout that holds it. A root that is in no checkout is
 * refused, since a plan beside it could not be seen.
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
    const inFolder = read.value.plans
      .filter(({ repository }) => repository === root.repository)
      .map(({ path, text }) => ({ path: posix.join(checkout.value.plansFolder, path), text }));
    const found = await readCheckout(root, checkout.value, inFolder, sources);
    if (!found.ok) {
      return found;
    }
    all.push({ ...found.value, repository: root.repository, checkout: checkout.value });
  }
  return ok(all);
}
