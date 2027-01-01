/**
 * Vendor-isolation boundary for graph-ingest parsers.
 *
 * Both the `jsonld-compatible` and `turtle` sub-path parsers consume
 * RDF/JS-compatible Term + Quad outputs from third-party libraries
 * (`jsonld.js` via n-quads, `n3.js` directly). This module normalises
 * those outputs through graph-core's `DataFactory` constructors so
 * the resulting `DatasetCore` carries only graph-core's typed
 * `Term`/`Quad` values — never raw vendor Quads.
 *
 * The vendor-isolation discipline is load-bearing: n3.js's
 * `Literal.direction` is typed as `string | null`, while graph-core's
 * `Literal.direction` is the narrower union `'' | 'ltr' | 'rtl'`.
 * Passing n3 literals directly into a `DatasetCore` would silently
 * widen the type through structural assignment. A text with a base
 * direction is refused here: graph-core can hold one, but it can neither
 * make nor canonicalise one, and without its direction it would be another
 * text, so that two statements became one. When RDF 1.2 base-direction
 * support lands, the change is at this boundary, not scattered through
 * downstream code.
 *
 * @packageDocumentation
 */

import {
  blankNode,
  defaultGraph,
  literal,
  namedNode,
  quad,
  tripleTerm,
} from '@oaknational/graph-core/data-factory';
import type {
  GraphTerm,
  Literal,
  ObjectTerm,
  PredicateTerm,
  Quad,
  SubjectTerm,
  TripleTerm,
} from '@oaknational/graph-core/term';

/**
 * What the terms of a parser have in common. n3.js gives a statement used as a term, such as the
 * one that an annotation of RDF 1.2 names, as a term whose `termType` is `Quad`. Its published
 * types leave that out, so the parts are read through this shape.
 */
interface ParsedTerm {
  readonly termType: string;
  readonly value: string;
  readonly language?: string;
  /** The base direction of a text. n3.js gives an empty one where there is none. */
  readonly direction?: string | null;
  readonly datatype?: { readonly value: string };
  readonly subject?: ParsedTerm;
  readonly predicate?: ParsedTerm;
  readonly object?: ParsedTerm;
}

/** A statement as a parser gives it. */
interface ParsedQuad {
  readonly subject: ParsedTerm;
  readonly predicate: ParsedTerm;
  readonly object: ParsedTerm;
  readonly graph: ParsedTerm;
}

/**
 * Discriminated failure variants when an n3 Term cannot be mapped to a
 * graph-core Term. In practice every Term emitted by a Turtle or
 * N-Quads parser is a NamedNode / BlankNode / Literal / DefaultGraph,
 * or in object position a statement used as a term;
 * `unsupported-term` fires only if a Variable or other unexpected
 * termType reaches this boundary (Variables are not produced by
 * parsing a serialised RDF document but are admissible in the n3 Term
 * union, so the check is defensive), or for a text with a base direction,
 * which `termType` then says.
 */
export interface NormalizeError {
  readonly kind: 'unsupported-term';
  readonly position: 'subject' | 'predicate' | 'object' | 'graph';
  readonly termType: string;
}

/**
 * Map an n3 subject Term to a graph-core SubjectTerm. n3 admits
 * NamedNode | BlankNode | Variable in subject position; Variable is
 * rejected here as not present in any Turtle/N-Quads document.
 */
function toSubjectTerm(term: ParsedTerm): SubjectTerm | NormalizeError {
  if (term.termType === 'NamedNode') {
    return namedNode(term.value);
  }
  if (term.termType === 'BlankNode') {
    return blankNode(term.value);
  }
  return { kind: 'unsupported-term', position: 'subject', termType: term.termType };
}

/**
 * Map an n3 predicate Term to a graph-core PredicateTerm
 * (`NamedNode`). The graph-core surface forbids non-NamedNode
 * predicates by type; n3 admits Variable in predicate position so the
 * check is defensive.
 */
function toPredicateTerm(term: ParsedTerm): PredicateTerm | NormalizeError {
  if (term.termType === 'NamedNode') {
    return namedNode(term.value);
  }
  return { kind: 'unsupported-term', position: 'predicate', termType: term.termType };
}

/**
 * Map a statement used as a term to a graph-core TripleTerm, its own
 * object included, which may be such a statement too.
 */
function toTripleTerm(term: ParsedTerm): TripleTerm | NormalizeError {
  if (term.subject === undefined || term.predicate === undefined || term.object === undefined) {
    return { kind: 'unsupported-term', position: 'object', termType: term.termType };
  }
  const subject = toSubjectTerm(term.subject);
  if (isNormalizeError(subject)) {
    return subject;
  }
  const predicate = toPredicateTerm(term.predicate);
  if (isNormalizeError(predicate)) {
    return predicate;
  }
  const object = toObjectTerm(term.object);
  return isNormalizeError(object) ? object : tripleTerm(subject, predicate, object);
}

/**
 * Map a parsed Literal to a graph-core Literal.
 *
 * For `Literal`, `language` is preferred over `datatype` when present
 * (RDF/JS language-tagged literals carry both: the language string and
 * the implicit `rdf:langString` datatype). graph-core's `literal()`
 * helper handles the discrimination at its language-vs-datatype
 * parameter. A text with a base direction is refused.
 */
function toLiteral(term: ParsedTerm): Literal | NormalizeError {
  if (term.direction) {
    return {
      kind: 'unsupported-term',
      position: 'object',
      termType: 'Literal with a base direction',
    };
  }
  if (term.language !== undefined && term.language.length > 0) {
    return literal(term.value, term.language);
  }
  return term.datatype === undefined
    ? { kind: 'unsupported-term', position: 'object', termType: term.termType }
    : literal(term.value, namedNode(term.datatype.value));
}

/**
 * Map an n3 object Term to a graph-core ObjectTerm.
 */
function toObjectTerm(term: ParsedTerm): ObjectTerm | NormalizeError {
  if (term.termType === 'NamedNode') {
    return namedNode(term.value);
  }
  if (term.termType === 'BlankNode') {
    return blankNode(term.value);
  }
  if (term.termType === 'Literal') {
    return toLiteral(term);
  }
  if (term.termType === 'Quad') {
    return toTripleTerm(term);
  }
  return { kind: 'unsupported-term', position: 'object', termType: term.termType };
}

/**
 * Map an n3 graph Term to a graph-core GraphTerm.
 */
function toGraphTerm(term: ParsedTerm): GraphTerm | NormalizeError {
  if (term.termType === 'DefaultGraph') {
    return defaultGraph();
  }
  if (term.termType === 'NamedNode') {
    return namedNode(term.value);
  }
  if (term.termType === 'BlankNode') {
    return blankNode(term.value);
  }
  return { kind: 'unsupported-term', position: 'graph', termType: term.termType };
}

/**
 * Type guard discriminating a `NormalizeError` from a successful
 * Term/Quad output. Exported so the parser modules can narrow uniformly.
 */
export function isNormalizeError(
  value: SubjectTerm | PredicateTerm | ObjectTerm | GraphTerm | Quad | NormalizeError,
): value is NormalizeError {
  return 'kind' in value && value.kind === 'unsupported-term';
}

/**
 * Map a single n3 Quad to a graph-core Quad, returning the first
 * normalisation error encountered (subject → predicate → object →
 * graph order).
 */
export function normalizeQuad(input: ParsedQuad): Quad | NormalizeError {
  const subject = toSubjectTerm(input.subject);
  if (isNormalizeError(subject)) {
    return subject;
  }
  const predicate = toPredicateTerm(input.predicate);
  if (isNormalizeError(predicate)) {
    return predicate;
  }
  const object = toObjectTerm(input.object);
  if (isNormalizeError(object)) {
    return object;
  }
  const graph = toGraphTerm(input.graph);
  if (isNormalizeError(graph)) {
    return graph;
  }
  return quad(subject, predicate, object, graph);
}
