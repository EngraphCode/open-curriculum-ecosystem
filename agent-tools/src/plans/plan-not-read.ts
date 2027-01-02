/**
 * Whether a place that a plan names holds a plan which the run did not read, as a statement that a rule can ask for.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import type { PlanOrigin } from '@oaknational/graph-ingest/front-matter';

import type { PlaceFinder } from './find-places.js';
import { keyOf } from './place-key.js';
import { PLAN, XSD_BOOLEAN } from './vocabulary.js';

/** Where the plans of a place are looked for, and the file of every plan that was read. */
interface Reading {
  readonly places: PlaceFinder;
  readonly origins: ReadonlyMap<string, PlanOrigin>;
}

/** Say of a place that it holds a plan which this run did not read, where it does. */
export async function planNotReadAt(
  place: string,
  text: string,
  { places, origins }: Reading,
): Promise<readonly Quad[]> {
  const read = new Set(
    [...origins.values()].map(({ repository, path }) => keyOf(`${repository}/${path}`)),
  );
  const plans = await places.plansAt(text);
  return plans.some((plan) => !read.has(keyOf(plan)))
    ? [
        quad(
          namedNode(place),
          namedNode(`${PLAN}holdsPlanNotRead`),
          literal('true', namedNode(XSD_BOOLEAN)),
        ),
      ]
    : [];
}
