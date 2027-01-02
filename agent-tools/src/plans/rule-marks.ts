/**
 * What the ontology says of how far a rule looks: at a plan and those that are linked with it, or at every plan.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import { PLAN } from './vocabulary.js';

/** The address of each rule that judges over every plan, so that any file may change what it finds. */
export const rulesOverEveryPlan = (terms: readonly Quad[]): ReadonlySet<string> =>
  new Set(
    terms
      .filter(
        ({ predicate, object }) =>
          predicate.value === `${PLAN}judgesOver` && object.value === `${PLAN}everyPlan`,
      )
      .map(({ subject }) => subject.value),
  );
