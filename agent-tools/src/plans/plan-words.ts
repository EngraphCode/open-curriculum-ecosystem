/**
 * By which words a file is known for a plan, or for a record that plans link to: what the
 * ontology says of them, in the words of its context.
 *
 * @packageDocumentation
 */

import type { PlanningOntology } from './build-graph.js';
import { pageTermsOf, type PageTerms } from './page-terms.js';

export interface PlanWords {
  /** The words for a level of plan, each a `type`. */
  readonly levels: ReadonlySet<string>;
  /** The fields at the top of a front matter that only a plan has. */
  readonly onlyInPlans: ReadonlySet<string>;
  /** What the page of a plan in Turtle is made by. */
  readonly page: PageTerms;
}

/** Find the words in the ontology. */
export function planWordsOf({
  context,
  terms,
}: Pick<PlanningOntology, 'context' | 'terms'>): PlanWords {
  const page = pageTermsOf(terms, context);
  const wordsFor = (addresses: ReadonlySet<string>): ReadonlySet<string> =>
    new Set([...addresses].flatMap((address) => page.words.get(address) ?? []));
  return { levels: wordsFor(page.levels), onlyInPlans: wordsFor(page.onlyInPlans), page };
}
