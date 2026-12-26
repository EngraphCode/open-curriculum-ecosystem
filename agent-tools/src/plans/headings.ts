/**
 * The headings that a page of a plan may have, as the ontology names them.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import { PLAN, RDFS_LABEL, RDFS_SUB_PROPERTY_OF } from './vocabulary.js';

/** The label of each property that is a section of the page. */
export function headingsOf(terms: readonly Quad[]): readonly string[] {
  const sections = new Set(
    terms
      .filter(
        ({ predicate, object }) =>
          predicate.value === RDFS_SUB_PROPERTY_OF && object.value === `${PLAN}section`,
      )
      .map(({ subject }) => subject.value),
  );
  return terms.flatMap(({ subject, predicate, object }) =>
    predicate.value === RDFS_LABEL && sections.has(subject.value) && object.termType === 'Literal'
      ? [object.value]
      : [],
  );
}
