/**
 * The relationships by which a plan, or a part of one, holds a part, as the ontology says them.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import { PLAN, RDFS_SUB_PROPERTY_OF } from './vocabulary.js';

const HOLDS = `${PLAN}holds`;

/** Every relationship by which a plan, or a part of one, holds a part. */
export const partRelationships = (terms: readonly Quad[]): ReadonlySet<string> =>
  new Set(
    terms
      .filter(
        ({ predicate, object }) =>
          predicate.value === RDFS_SUB_PROPERTY_OF && object.value === HOLDS,
      )
      .map(({ subject }) => subject.value),
  );
