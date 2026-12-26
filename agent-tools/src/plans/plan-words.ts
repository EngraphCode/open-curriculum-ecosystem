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
  /** The fields at the top of a front matter that only a plan has. */
  readonly onlyInPlans: ReadonlySet<string>;
}

/** Find the words in the ontology. */
export function planWordsOf({
  context,
  terms,
}: Pick<PlanningOntology, 'context' | 'terms'>): PlanWords {
  const words = wordsOf(context);
  const wordsOfAll = (property: string, value: string): ReadonlySet<string> =>
    new Set(
      terms
        .filter(({ predicate, object }) => predicate.value === property && object.value === value)
        .flatMap(({ subject }) => words.get(subject.value) ?? []),
    );
  return {
    levels: wordsOfAll(RDFS_SUB_CLASS_OF, `${PLAN}Plan`),
    onlyInPlans: wordsOfAll(`${PLAN}onlyInPlans`, 'true'),
  };
}
