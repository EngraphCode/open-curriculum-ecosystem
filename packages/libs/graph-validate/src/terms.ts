/**
 * The terms that both engines can hold, and the way back from an engine's term.
 */

import { blankNode, literal, namedNode, tripleTerm } from '@oaknational/graph-core/data-factory';
import type {
  BlankNode,
  Literal,
  NamedNode,
  ObjectTerm,
  Quad,
  SubjectTerm,
  TripleTerm,
} from '@oaknational/graph-core/term';

import type { GraphError } from './types.js';

/** The property by which an id points to the statement that it stands for. */
export const REIFIES = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#reifies';

/**
 * A term that is no statement.
 */
export type PlainTerm = NamedNode | BlankNode | Literal;

/**
 * A term that both engines can hold: a plain one, or a statement used as a term. An id of a
 * statement points to one, by `rdf:reifies`.
 */
export type HeldTerm = PlainTerm | TripleTerm;

/**
 * What the terms of either engine have in common.
 */
interface EngineTerm {
  readonly termType: string;
  readonly value: string;
  readonly language?: string;
  readonly datatype?: { readonly value: string };
  /** The parts of a statement used as a term, whose `termType` is `Quad` in both engines. */
  readonly subject?: EngineTerm;
  readonly predicate?: EngineTerm;
  readonly object?: EngineTerm;
}

/**
 * Whether both engines can hold a term: it has no base direction, which SHACL Core does not
 * know, and neither has a text anywhere inside it, where it is a statement.
 */
export function isHeldTerm(term: ObjectTerm): boolean {
  return term.termType === 'TripleTerm'
    ? isHeldTerm(term.object)
    : term.termType !== 'Literal' || term.direction === '';
}

/**
 * Whether a value is a node, and no text, number or whole statement.
 */
export function isNode(term: HeldTerm | undefined): term is SubjectTerm {
  return term?.termType === 'NamedNode' || term?.termType === 'BlankNode';
}

/**
 * The error for a quad whose object cannot be held.
 */
export function unsupportedObject(quad: Quad): GraphError {
  return {
    name: 'bad-term',
    message: `The value of ${quad.predicate.value} on ${quad.subject.value} has a text with a base direction, which can be neither checked nor queried.`,
  };
}

/** Turn an engine's statement into a term, or into `undefined` where a part of it cannot be one. */
function fromEngineStatement(term: EngineTerm): TripleTerm | undefined {
  const [subject, predicate, object] = [term.subject, term.predicate, term.object].map((part) =>
    part === undefined ? undefined : fromEngineTerm(part),
  );
  return isNode(subject) && predicate?.termType === 'NamedNode' && object !== undefined
    ? tripleTerm(subject, predicate, object)
    : undefined;
}

/**
 * Turn an engine's term into a `graph-core` term, or into `undefined` when it is
 * of a kind that a row or a finding cannot hold.
 */
export function fromEngineTerm(term: EngineTerm): HeldTerm | undefined {
  if (term.termType === 'NamedNode') {
    return namedNode(term.value);
  }
  if (term.termType === 'BlankNode') {
    return blankNode(term.value);
  }
  if (term.termType === 'Quad') {
    return fromEngineStatement(term);
  }
  if (term.termType !== 'Literal' || term.datatype === undefined) {
    return undefined;
  }
  const hasLanguage = term.language !== undefined && term.language !== '';
  return literal(term.value, hasLanguage ? term.language : namedNode(term.datatype.value));
}
