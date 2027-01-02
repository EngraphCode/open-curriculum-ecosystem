/**
 * Puts relations in an order in which each comes after those that make what it asks for.
 */

import { err, ok, type Result } from '@oaknational/result';

import type { RelationText } from './relation-text.js';
import type { GraphError } from './types.js';

/** A relation that has been read, with its name. */
interface NamedRelation extends RelationText {
  readonly name: string;
}

/** What a relation waits for. */
interface InOrder {
  /** The names of the relations that make what it asks for, each of which has to run before it. */
  readonly after: ReadonlySet<string>;
}

/** An address that a relation asks for, and one that makes it. */
interface Feed<T> {
  readonly address: string;
  readonly maker: T;
}

/** All that some relations make of what one asks for. */
const feedsOf = <T extends NamedRelation>({ reads }: T, makers: readonly T[]): readonly Feed<T>[] =>
  makers.flatMap((maker) =>
    maker.makes
      .filter(({ predicate }) => reads.has(predicate))
      .map(({ predicate }) => ({ address: predicate, maker })),
  );

/** Say what a relation waits for. */
function waitsFor(relation: NamedRelation, { address, maker }: Feed<NamedRelation>): string {
  const who = maker === relation ? 'it makes itself' : `${maker.name} makes`;
  return `${relation.name} asks for ${address}, which ${who}`;
}

/**
 * Name each relation of a ring, where each of these waits for another of them or for itself. The error
 * is about a single one where that asks for what it makes itself.
 */
function ringAmong(waiting: readonly NamedRelation[]): GraphError {
  const met = new Map<NamedRelation, string>();
  let [at] = waiting;
  // From each to one that it waits for: the walk has to come back to one that it met, and the ring begins there.
  while (at !== undefined && !met.has(at)) {
    const [feed] = feedsOf(at, waiting);
    met.set(at, feed === undefined ? '' : waitsFor(at, feed));
    at = feed?.maker;
  }
  const start = [...met.keys()].findIndex((relation) => relation === at);
  const ring = [...met].slice(start);
  const waits = ring.map(([, wait]) => wait).join('; ');
  const [only, ...others] = ring.map(([{ name }]) => name);
  return {
    ...(others.length === 0 && only !== undefined && { relation: only }),
    name: 'relation-feeds-relation',
    message: `The relation ${waits}. So there is none that could run first. Ask for what one of these is made from, in its place.`,
  };
}

/**
 * Put relations in an order in which each comes after all that make what it asks for. Those that wait
 * for nothing keep the order that they came in. A ring of them is refused.
 */
export function inOrder<T extends NamedRelation>(
  relations: readonly T[],
): Result<readonly (T & InOrder)[], GraphError> {
  const ordered: (T & InOrder)[] = [];
  let waiting = relations;
  while (waiting.length > 0) {
    const still = waiting.filter((relation) => feedsOf(relation, waiting).length > 0);
    if (still.length === waiting.length) {
      return err(ringAmong(waiting));
    }
    for (const relation of waiting.filter((one) => !still.includes(one))) {
      const after = new Set(feedsOf(relation, relations).map(({ maker }) => maker.name));
      ordered.push({ ...relation, after });
    }
    waiting = still;
  }
  return ok(ordered);
}
