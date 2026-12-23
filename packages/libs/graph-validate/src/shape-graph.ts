/**
 * The form in which the SHACL engine reads a graph.
 *
 * `graph-core` terms carry no `equals` method, which the engine calls, so each
 * term becomes an `n3` term. The graph that a quad belongs to is left out, so
 * that rules are checked over all the graphs as one, as queries are.
 */

import type { Quad } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';
import { DataFactory, Store, type Quad as EngineQuad } from 'n3';

import { isPlainTerm, unsupportedObject, type PlainTerm } from './terms.js';
import type { GraphError } from './types.js';

function toEngineObject(term: PlainTerm): EngineQuad['object'] {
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

/**
 * Hold a graph in the form that the SHACL engine reads.
 */
export function toShapeGraph(quads: readonly Quad[]): Result<Store, GraphError> {
  const store = new Store();
  for (const quad of quads) {
    if (!isPlainTerm(quad.object)) {
      return err(unsupportedObject(quad));
    }
    store.addQuad(
      DataFactory.quad(
        toEngineSubject(quad.subject),
        DataFactory.namedNode(quad.predicate.value),
        toEngineObject(quad.object),
      ),
    );
  }
  return ok(store);
}
