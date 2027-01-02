/**
 * What the marks of a plan are made by, as the ontology and its context say it.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import { markNamesOf, type MarkNames } from './mark-names.js';
import { partRelationships } from './part-relationships.js';
import { PLAN, RDFS_LABEL, RDFS_SUB_PROPERTY_OF } from './vocabulary.js';

/** What the ontology says of the statements that the marks are made from. */
export interface MarkTerms {
  /** The relationships by which a plan holds a part. */
  readonly holding: ReadonlySet<string>;
  /** The property of each section of the page, by the section's heading. */
  readonly sections: ReadonlyMap<string, string>;
  /** The properties that an agreement to a plan leaves out. */
  readonly outsideAgreement: ReadonlySet<string>;
  readonly names: MarkNames;
}

/** Read from the terms of the ontology, and from its context, what the marks are made by. */
export function markTermsOf(terms: readonly Quad[], contextText: string): MarkTerms {
  const sections = new Set(
    terms
      .filter(
        ({ predicate, object }) =>
          predicate.value === RDFS_SUB_PROPERTY_OF && object.value === `${PLAN}section`,
      )
      .map(({ subject }) => subject.value),
  );
  const labels = terms.filter(
    ({ subject, predicate }) => predicate.value === RDFS_LABEL && sections.has(subject.value),
  );
  return {
    holding: partRelationships(terms),
    sections: new Map(labels.map(({ subject, object }) => [object.value, subject.value])),
    outsideAgreement: new Set(
      terms
        .filter(
          ({ predicate, object }) =>
            predicate.value === `${PLAN}outsideAgreement` && object.value === 'true',
        )
        .map(({ subject }) => subject.value),
    ),
    names: markNamesOf(contextText),
  };
}
