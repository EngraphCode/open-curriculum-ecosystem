/**
 * The query engine's store, held only while it is used.
 */

import type { Quad } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';
import { Store } from 'oxigraph';

import { engineFailure } from './engine-failure.js';
import type { PlainTerm } from './terms.js';
import type { GraphError } from './types.js';

/**
 * A statement in the form that the engine reads. One that is the object of another has the same
 * form, and stands in the default graph, since a statement used as a term is in no graph.
 */
export interface EngineStatement extends Omit<Quad, 'object'> {
  readonly object: PlainTerm | EngineStatement;
}

declare module 'oxigraph' {
  /** What the engine does, and leaves out of its types. */
  interface Store {
    /**
     * Take a statement whose terms are plain objects, and read what they hold. A term that the
     * engine makes for a caller stands in its memory, as a store does, so none is made.
     */
    add(statement: EngineStatement): void;
    /** Whether the store holds a statement, in the same form. */
    has(statement: EngineStatement): boolean;
    /** Take a statement out, in the same form. */
    delete(statement: EngineStatement): void;
    /** Give the store's memory back. */
    free(): void;
  }
}

function openStore(): Result<Store, GraphError> {
  try {
    return ok(new Store());
  } catch (error) {
    return err(engineFailure(error, 'The graph could not be opened'));
  }
}

function closeStore(store: Store): GraphError | undefined {
  try {
    store.free();
    return undefined;
  } catch (error) {
    return engineFailure(error, 'The graph could not be closed');
  }
}

/**
 * Open a store with nothing in it, use it, and give its memory back.
 *
 * A store lives in the engine's own memory, which JavaScript does not clear in time: it frees a
 * store that nobody uses only between two turns of the event loop, and a run that waits for
 * nothing outside itself has one turn. So this is the one place where a store is made, and none
 * outlives its use.
 */
export function withStore<T, E>(use: (store: Store) => Result<T, E>): Result<T, E | GraphError> {
  const store = openStore();
  if (!store.ok) {
    return store;
  }
  let result: Result<T, E>;
  let notClosed: GraphError | undefined;
  try {
    result = use(store.value);
  } finally {
    notClosed = closeStore(store.value);
  }
  // Where a query broke the engine, that query's error says more than this one.
  return result.ok && notClosed !== undefined ? err(notClosed) : result;
}
