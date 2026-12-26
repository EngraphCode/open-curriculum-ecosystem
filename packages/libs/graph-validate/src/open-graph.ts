/**
 * A graph that is ready to be queried.
 */

import { quad } from '@oaknational/graph-core/data-factory';
import type { Literal as TextTerm, Quad } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';
import {
  blankNode,
  literal,
  namedNode,
  type BlankNode,
  type Literal,
  type NamedNode,
  type Store,
} from 'oxigraph';

import { engineFailure } from './engine-failure.js';
import { withStore } from './engine-store.js';
import { isPlainTerm, unsupportedObject, type PlainTerm } from './terms.js';
import type { GraphError } from './types.js';

/**
 * A graph that {@link withGraph} has made ready.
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

/** Put a statement into the engine, in the graph that it belongs to. */
function addTo(store: Store, { subject, predicate, object, graph }: Quad): GraphError | undefined {
  try {
    store.add(quad(subject, predicate, object, graph));
    return undefined;
  } catch (error) {
    const place = `${predicate.value} on ${subject.value}`;
    return engineFailure(error, `The statement of ${place} cannot be held`, 'bad-term');
  }
}

function fillGraph(store: Store, data: readonly Quad[]): Result<OpenGraph, GraphError> {
  for (const statement of data) {
    const refusal = isPlainTerm(statement.object)
      ? addTo(store, statement)
      : unsupportedObject(statement);
    if (refusal !== undefined) {
      return err(refusal);
    }
  }
  return ok(new OpenGraph(store));
}

/**
 * Make a graph ready to be queried, and hand it to `use`. A statement that stands in a graph
 * with a name is seen only by a query that asks for that graph, as `GRAPH <its name> { ... }`.
 *
 * The graph is there for `use` alone: when `use` ends its memory is given back, and a query of
 * it after that is an error.
 *
 * @example
 * ```typescript
 * const rows = withGraph(quads, (graph) =>
 *   select(graph, 'SELECT ?s { ?s ?p <urn:value:it> }', { it }),
 * );
 * ```
 */
export function withGraph<T, E>(
  data: readonly Quad[],
  use: (graph: OpenGraph) => Result<T, E>,
): Result<T, E | GraphError> {
  return withStore<T, E | GraphError>((store) => {
    const graph = fillGraph(store, data);
    return graph.ok ? use(graph.value) : graph;
  });
}
