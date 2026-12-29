/**
 * The forms in which a file of plans is read, from the ontology.
 *
 * @packageDocumentation
 */

import type { FrontMatterOptions } from '@oaknational/graph-ingest/front-matter';

import { PLAN, PLAN_BASE } from './vocabulary.js';
import { wordsOf } from './words.js';

/** What of the ontology says which words a plan may have. */
interface OntologyWords {
  /** The text of the JSON-LD context. */
  readonly context: string;
  readonly headings: readonly string[];
}

/**
 * What a file of plans is read with, on main as today. A request stands in a register, which not
 * every run reads, so a link to one may lead to nothing that was given. Work that changes no file
 * says so with an empty list, and a rule says which plan may.
 */
export const formsOf = ({ context, headings }: OntologyWords): FrontMatterOptions => ({
  context,
  headings,
  base: PLAN_BASE,
  mayLeadOutside: wordsFor(`${PLAN}toRequest`, context),
  mayBeEmpty: wordsFor(`${PLAN}writes`, context),
});

/** The word that a plan has for a property, where the context has one. */
const wordsFor = (property: string, context: string): ReadonlySet<string> =>
  new Set([...wordsOf(context)].flatMap(([address, word]) => (address === property ? [word] : [])));
