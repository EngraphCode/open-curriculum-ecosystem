/**
 * Looks for what leads back to itself.
 */

import type { Term } from 'n3';

/** Whether the steps from a node come back to it, by any number of them. */
export function comesBack<T extends Term>(start: T, next: (node: T) => readonly T[]): boolean {
  const met = new Map(next(start).map((node) => [node.id, node]));
  // A map gives the entries that are added while it is walked, each one time.
  for (const node of met.values()) {
    for (const further of next(node)) {
      met.set(further.id, further);
    }
  }
  return met.has(start.id);
}
