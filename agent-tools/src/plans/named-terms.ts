/**
 * The addresses that a shape names, so that a rule on the ontology can ask whether each is declared.
 *
 * @remarks Those that a query names are read by `graph-validate`, which reads a query for itself too.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';

/** For each shape that has an address, every address that it names, in the nodes without one that it holds too. */
export function namedInShapes(shapes: readonly Quad[]): ReadonlyMap<string, ReadonlySet<string>> {
  const said = new Map<string, Quad[]>();
  for (const one of shapes) {
    said.set(one.subject.value, [...(said.get(one.subject.value) ?? []), one]);
  }
  const namedFrom = (start: string): ReadonlySet<string> => {
    const named = new Set<string>();
    // A set that grows while it is walked, so that each node is read once.
    const nodes = new Set([start]);
    for (const node of nodes) {
      for (const { predicate, object } of said.get(node) ?? []) {
        named.add(predicate.value);
        if (object.termType === 'NamedNode') {
          named.add(object.value);
        } else if (object.termType === 'BlankNode') {
          nodes.add(object.value);
        }
      }
    }
    return named;
  };
  const addresses = new Set(
    shapes.flatMap(({ subject }) => (subject.termType === 'NamedNode' ? [subject.value] : [])),
  );
  return new Map([...addresses].map((address) => [address, namedFrom(address)]));
}
