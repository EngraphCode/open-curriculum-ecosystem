/**
 * The names by which the marks know a term, a theme and an id, without the address that they stand at.
 *
 * A term goes in by its two names, the word that an author types for it and its own name in the
 * ontology. So the ontology can move to another address, whole or in part, and no mark changes,
 * while a term that is renamed, or a word that is given to another term, changes the mark of every
 * text that it stands in.
 *
 * @packageDocumentation
 */

import { PLAN_BASE } from './vocabulary.js';
import { basesOf, wordsOf } from './words.js';

/** Both names of a term, or the whole address of what no author has a word for. */
type TermName = string | readonly [word: string, name: string];

export interface MarkNames {
  /** Name a field, a level or a listed value. */
  readonly ofTerm: (address: string) => TermName;
  /** Name what a field leads to: a term, or an address without what the field leaves out of it. */
  readonly ofObject: (field: string, address: string) => TermName;
}

/** Read the names from the context of the ontology, which has one word for each address. */
export function markNamesOf(contextText: string): MarkNames {
  const words = wordsOf(contextText);
  const bases = basesOf(contextText);
  const ofTerm = (address: string): TermName => {
    const word = words.get(address);
    return word === undefined ? address : [word, address.replace(/^.*[#/]/u, '')];
  };
  return {
    ofTerm,
    ofObject: (field, address) => {
      const base = bases.get(field) ?? PLAN_BASE;
      return address.startsWith(base) ? address.slice(base.length) : ofTerm(address);
    },
  };
}
