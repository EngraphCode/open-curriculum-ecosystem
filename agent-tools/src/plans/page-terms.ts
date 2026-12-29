/**
 * What the ontology and its context say of the page of a plan: the word for each field, the headings,
 * and which relationships hold a part.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

import { markTermsOf } from './mark-terms.js';
import { PLAN, RDFS_SUB_CLASS_OF } from './vocabulary.js';
import { fieldsOf, wordsOf, type Field } from './words.js';

/** What a page is made by. Everything is known by its address. */
export interface PageTerms {
  /** The text of the context. */
  readonly context: string;
  /** Each field, in the order in which a page gives them. */
  readonly fields: ReadonlyMap<string, Field>;
  /** The word for every term, a level of plan among them. */
  readonly words: ReadonlyMap<string, string>;
  /** The levels of plan. */
  readonly levels: ReadonlySet<string>;
  /** The fields that only a plan has. */
  readonly onlyInPlans: ReadonlySet<string>;
  /** The relationships by which a plan holds a part. */
  readonly holding: ReadonlySet<string>;
  /** The heading of each section, in the order in which a page gives them. */
  readonly headings: ReadonlyMap<string, string>;
}

/** Read from the terms of the ontology, and from its context, what a page is made by. */
export function pageTermsOf(terms: readonly Quad[], contextText: string): PageTerms {
  const { holding, sections } = markTermsOf(terms, contextText);
  const allWith = (property: string, value: string): ReadonlySet<string> =>
    new Set(
      terms
        .filter(({ predicate, object }) => predicate.value === property && object.value === value)
        .map(({ subject }) => subject.value),
    );
  return {
    context: contextText,
    fields: fieldsOf(contextText),
    words: wordsOf(contextText),
    levels: allWith(RDFS_SUB_CLASS_OF, `${PLAN}Plan`),
    onlyInPlans: allWith(`${PLAN}onlyInPlans`, 'true'),
    holding,
    headings: new Map([...sections].map(([heading, property]) => [property, heading])),
  };
}
