/**
 * The terms that both engines can hold, and the way back from an engine's term.
 */

import { blankNode, literal, namedNode } from '@oaknational/graph-core/data-factory';
import type { BlankNode, Literal, NamedNode, ObjectTerm, Quad } from '@oaknational/graph-core/term';

import type { GraphError } from './types.js';

/**
 * A term that both engines can hold.
 */
export type PlainTerm = NamedNode | BlankNode | Literal;

/**
 * What the terms of either engine have in common.
 */
interface EngineTerm {
  readonly termType: string;
  readonly value: string;
  readonly language?: string;
  readonly datatype?: { readonly value: string };
}

/**
 * Whether both engines can hold a term: it is no triple used as a term, and has
 * no base direction, which SHACL Core does not know.
 */
export function isPlainTerm(term: ObjectTerm): term is PlainTerm {
  return term.termType !== 'TripleTerm' && !(term.termType === 'Literal' && term.direction !== '');
}

/**
 * The error for a quad whose object cannot be held.
 */
export function unsupportedObject(quad: Quad): GraphError {
  return {
    name: 'bad-term',
    message: `The value of ${quad.predicate.value} on ${quad.subject.value} is a triple, or a text with a base direction. Neither can be checked or queried.`,
  };
}

/**
 * Turn an engine's term into a `graph-core` term, or into `undefined` when it is
 * of a kind that a row or a finding cannot hold.
 */
export function fromEngineTerm(term: EngineTerm): PlainTerm | undefined {
  if (term.termType === 'NamedNode') {
    return namedNode(term.value);
  }
  if (term.termType === 'BlankNode') {
    return blankNode(term.value);
  }
  if (term.termType !== 'Literal' || term.datatype === undefined) {
    return undefined;
  }
  const hasLanguage = term.language !== undefined && term.language !== '';
  return literal(term.value, hasLanguage ? term.language : namedNode(term.datatype.value));
}
