/**
 * What may be found of a plan, or of a part of one, that stands in no file that was read, and that others name.
 *
 * @packageDocumentation
 */

import type { PlanningGraph } from './build-graph.js';
import { inOrder } from './in-order.js';
import { fileOf, inNoPlan, type Place } from './places.js';
import { RDF_TYPE } from './vocabulary.js';

/** The files that could not be read whole and from which a finding may follow, by the place at which it is told. */
type UnreadAt = ReadonlyMap<string, readonly Place[]>;

/**
 * Say of each address that stands in no file of a graph, and that nothing describes, from which files that could not be
 * read whole a finding there may follow. All that is known of it is what the files say that name it, so these are the
 * files from which a finding in one of those may follow. What the ontology or a register describes is known by itself.
 *
 * @param at - The same for what is found in each file of the graph.
 */
export function unreadOfNoFile(
  { stated, quads, origins }: Pick<PlanningGraph, 'stated' | 'quads' | 'origins'>,
  at: UnreadAt,
): UnreadAt {
  const described = new Set(
    quads
      .filter(({ predicate }) => predicate.value === RDF_TYPE)
      .map(({ subject }) => subject.value),
  );
  const isInNoFile = ({ termType, value }: PlanningGraph['stated'][number]['object']): boolean =>
    termType === 'NamedNode' && !origins.has(value) && !described.has(value);
  const found = new Map<string, Map<string, Place>>();
  for (const { subject, object } of stated.filter((one) => isInNoFile(one.object))) {
    const origin = origins.get(subject.value);
    const unread = origin === undefined ? [] : (at.get(fileOf(origin)) ?? []);
    if (unread.length > 0) {
      const known = found.get(object.value) ?? new Map<string, Place>();
      found.set(object.value, known);
      unread.forEach((file) => known.set(file.place, file));
    }
  }
  return new Map(
    [...found].map(([address, files]) => [
      inNoPlan(address),
      [...files.values()].toSorted((a, b) => inOrder(a.place, b.place)),
    ]),
  );
}
