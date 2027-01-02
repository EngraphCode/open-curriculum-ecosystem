/**
 * By which words a file is known for a plan, or for a record that plans link to: what the
 * ontology says of them, in the words of its context.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import { pageTermsOf, type PageTerms } from './page-terms.js';

export interface PlanWords {
  /** The words for a level of plan, each a `type`. */
  readonly levels: ReadonlySet<string>;
  /** The fields at the top of a front matter that only a plan has. */
  readonly onlyInPlans: ReadonlySet<string>;
  /** What the page of a plan in Turtle is made by. */
  readonly page: PageTerms;
}

/** What the words are found in. It is said here and not taken from the graph, which itself looks for plans by these words. */
interface Wording {
  /** The text of the JSON-LD context. */
  readonly context: string;
  /** The terms of the ontology. */
  readonly terms: readonly Quad[];
}

/** Find the words in the ontology. */
export function planWordsOf({ context, terms }: Wording): PlanWords {
  const page = pageTermsOf(terms, context);
  const wordsFor = (addresses: ReadonlySet<string>): ReadonlySet<string> =>
    new Set([...addresses].flatMap((address) => page.words.get(address) ?? []));
  return { levels: wordsFor(page.levels), onlyInPlans: wordsFor(page.onlyInPlans), page };
}
