/**
 * Runs parts of a whole together, so that one that fails is named and stops no other.
 *
 * @packageDocumentation
 */

import type { Result } from '@oaknational/result';

/** What was found by running some parts, and each part that could not be run, with the reason. */
export interface Ran<P, T> {
  readonly found: readonly T[];
  readonly failed: readonly { readonly part: P; readonly why: string }[];
}

/** Run some parts together. Where that fails, run each half. */
export async function runEach<P, T>(
  parts: readonly P[],
  run: (some: readonly P[]) => Promise<Result<readonly T[], { readonly message: string }>>,
): Promise<Ran<P, T>> {
  const [first] = parts;
  if (first === undefined) {
    return { found: [], failed: [] };
  }
  const all = await run(parts);
  if (all.ok) {
    return { found: all.value, failed: [] };
  }
  if (parts.length === 1) {
    return { found: [], failed: [{ part: first, why: all.error.message }] };
  }
  const middle = Math.ceil(parts.length / 2);
  const left = await runEach(parts.slice(0, middle), run);
  const right = await runEach(parts.slice(middle), run);
  return {
    found: [...left.found, ...right.found],
    failed: [...left.failed, ...right.failed],
  };
}
