/**
 * The values that a field may take, where the ontology closes the list of them.
 *
 * The rule of such a field names a class, whose members the ontology itself holds, or it lists the
 * values one by one. A class with no member there, such as a tier of plan, is no closed list. Nor are
 * the themes: that list belongs to a repository, and their rule names no class.
 *
 * @packageDocumentation
 */

import type { Row } from '@oaknational/graph-validate';
import { typeSafeEntries } from '@oaknational/type-helpers';

import type { JsonObject } from '../../core/json.js';
import { textOf } from '../answer-rows.js';

/**
 * Each value that a rule allows a term, at any depth. What `sh:not` holds is left out. A rule may reach
 * the term through others, as that of a tier reaches a term of a part: the last on its path is meant.
 */
export const VALUES_QUESTION = `SELECT DISTINCT ?rule ?term ?value ?definition {
    { ?inner sh:path ?term } UNION { ?inner sh:path/rdf:rest* ?last . ?last rdf:first ?term ; rdf:rest rdf:nil }
    { ?inner sh:class ?list . ?value a ?list } UNION { ?inner sh:in/rdf:rest*/rdf:first ?value }
    FILTER(isIRI(?term))
    ?rule (sh:property|sh:node|sh:or|sh:xone|sh:and|rdf:rest|rdf:first)* ?inner
    OPTIONAL { ?value skos:definition ?definition }
  } ORDER BY ?rule ?term ?value`;

/** A value that a rule allows a term, each by its address. */
export interface ListedValue {
  readonly rule: string;
  readonly term: string;
  readonly value: string;
  readonly definition: string | undefined;
}

/** What the template says of one value. */
export interface ValueEntry {
  /** The address of the value. */
  readonly term: string;
  /** What the messages of the check call it. */
  readonly word: string;
  readonly definition: string;
}

/** Read a row of {@link VALUES_QUESTION}. */
export function readListed(row: Row): ListedValue {
  return {
    rule: textOf(row, 'rule') ?? '',
    term: textOf(row, 'term') ?? '',
    value: textOf(row, 'value') ?? '',
    definition: textOf(row, 'definition'),
  };
}

/** The values that an author can type and look up, in the order of their words in the context. */
export function valueEntries(
  listed: readonly ListedValue[],
  words: JsonObject,
): readonly ValueEntry[] {
  return typeSafeEntries(words).flatMap(([word, said]) =>
    listed.flatMap(({ value, definition }) =>
      value === said && definition !== undefined ? [{ term: value, word, definition }] : [],
    ),
  );
}
