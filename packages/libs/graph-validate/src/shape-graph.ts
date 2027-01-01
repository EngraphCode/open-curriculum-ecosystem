/**
 * The form in which the SHACL engine reads a graph.
 *
 * `graph-core` terms carry no `equals` method, which the engine calls, so each
 * term becomes an `n3` term. The graph that a quad belongs to is left out.
 */

import type { ObjectTerm, Quad } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';
import { DataFactory, Store, type Quad as EngineQuad } from 'n3';

import { isHeldTerm, REIFIES } from './terms.js';
import type { GraphError } from './types.js';
import { unsupportedObject } from './unsupported-object.js';

/** What may be an object in the engine. The type that `n3` itself gives leaves out a statement. */
type EngineObject = Parameters<Store['add']>[0]['object'];

function toEngineObject(term: ObjectTerm): EngineObject {
  if (term.termType === 'TripleTerm') {
    return toEngineStatement(term);
  }
  if (term.termType === 'Literal') {
    const form = term.language === '' ? DataFactory.namedNode(term.datatype.value) : term.language;
    return DataFactory.literal(term.value, form);
  }
  return toEngineSubject(term);
}

function toEngineSubject(
  term: Quad['subject'],
): ReturnType<typeof DataFactory.namedNode | typeof DataFactory.blankNode> {
  return term.termType === 'NamedNode'
    ? DataFactory.namedNode(term.value)
    : DataFactory.blankNode(term.value);
}

/** A statement, or a statement used as a term, which the engine holds in the same form. */
function toEngineStatement({
  subject,
  predicate,
  object,
}: Pick<Quad, 'subject' | 'predicate' | 'object'>): EngineQuad {
  return DataFactory.quad(
    toEngineSubject(subject),
    DataFactory.namedNode(predicate.value),
    toEngineObject(object),
  );
}

/** The error for a statement that the engine cannot check, or nothing. */
function refuseStatement(quad: Quad): GraphError | undefined {
  if (!isHeldTerm(quad.object)) {
    return unsupportedObject(quad);
  }
  return quad.object.termType !== 'TripleTerm' || quad.predicate.value === REIFIES
    ? undefined
    : {
        name: 'bad-term',
        message: `The value of ${quad.predicate.value} on ${quad.subject.value} is a whole statement. Only rdf:reifies may have one in a check, since sh:nodeKind and sh:pattern can pass it in silence. Give the statement an id, and point to that.`,
      };
}

/**
 * Hold a graph in the form that the SHACL engine reads.
 *
 * A whole statement is taken as the value of `rdf:reifies` alone, which is how a statement has an
 * id. The engine's `sh:nodeKind` and `sh:pattern` can pass one in silence, so a field that holds
 * one by mistake would pass unseen.
 */
export function toShapeGraph(quads: readonly Quad[]): Result<Store, GraphError> {
  const store = new Store();
  for (const quad of quads) {
    const refusal = refuseStatement(quad);
    if (refusal !== undefined) {
      return err(refusal);
    }
    store.addQuad(toEngineStatement(quad));
  }
  return ok(store);
}
