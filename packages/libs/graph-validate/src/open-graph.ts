/**
 * A graph that is ready to be queried.
 */

import type { Literal as TextTerm, Quad } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';
import {
  blankNode,
  literal,
  namedNode,
  quad as engineQuad,
  Store,
  type BlankNode,
  type Literal,
  type NamedNode,
} from 'oxigraph';

import { engineFailure } from './engine-failure.js';
import { isPlainTerm, unsupportedObject, type PlainTerm } from './terms.js';
import type { GraphError } from './types.js';

/**
 * A graph that {@link openGraph} has made ready.
 *
 * It holds the engine and does not give it: a graph can only be passed to
 * `select`. Filling the engine is the slow part, so one graph serves any number
 * of queries.
 */
export class OpenGraph {
  readonly #store: Store;

  constructor(store: Store) {
    this.#store = store;
  }

  /** The engine inside a graph, for this package alone. */
  static storeOf(graph: OpenGraph): Store {
    return graph.#store;
  }
}

function toEngineText(term: TextTerm): Literal {
  return literal(term.value, term.language === '' ? namedNode(term.datatype.value) : term.language);
}

/**
 * Turn a term into the query engine's own. The engine throws for an address or
 * a language that is not well formed.
 */
export function toEngineTerm(term: PlainTerm): NamedNode | BlankNode | Literal {
  if (term.termType === 'Literal') {
    return toEngineText(term);
  }
  return term.termType === 'NamedNode' ? namedNode(term.value) : blankNode(term.value);
}

function fillGraph(store: Store, data: readonly Quad[]): Result<OpenGraph, GraphError> {
  for (const quad of data) {
    if (!isPlainTerm(quad.object)) {
      return err(unsupportedObject(quad));
    }
    try {
      const { subject, predicate, object } = quad;
      const start = subject.termType === 'NamedNode' ? namedNode : blankNode;
      store.add(engineQuad(start(subject.value), namedNode(predicate.value), toEngineTerm(object)));
    } catch (error) {
      const place = `${quad.predicate.value} on ${quad.subject.value}`;
      return err(engineFailure(error, `The statement of ${place} cannot be held`, 'bad-term'));
    }
  }
  return ok(new OpenGraph(store));
}

/**
 * Make a graph ready to be queried. All the graphs of the data are read as one.
 *
 * @example
 * ```typescript
 * const graph = openGraph(quads);
 * if (graph.ok) {
 *   const rows = select(graph.value, 'SELECT ?s { ?s ?p <urn:value:it> }', { it });
 * }
 * ```
 */
export function openGraph(data: readonly Quad[]): Result<OpenGraph, GraphError> {
  try {
    return fillGraph(new Store(), data);
  } catch (error) {
    return err(engineFailure(error, 'The graph could not be opened'));
  }
}
