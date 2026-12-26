/**
 * By which words a file is known for a plan, or for a record that plans link to: what the
 * ontology says of them, in the words of its context.
 *
 * @packageDocumentation
 */

import type { PlanningOntology } from './build-graph.js';
import { PLAN, RDFS_SUB_CLASS_OF } from './vocabulary.js';
import { wordsOf } from './words.js';

export interface PlanWords {
  /** The words for a level of plan, each a `type`. */
  readonly levels: ReadonlySet<string>;
}

/** Find the words in the ontology. */
export function planWordsOf({
  context,
  terms,
}: Pick<PlanningOntology, 'context' | 'terms'>): PlanWords {
  const words = wordsOf(context);
  const levels = terms
    .filter(
      ({ predicate, object }) =>
        predicate.value === RDFS_SUB_CLASS_OF && object.value === `${PLAN}Plan`,
    )
    .flatMap(({ subject }) => words.get(subject.value) ?? []);
  return { levels: new Set(levels) };
}
