/**
 * Looks for the class on which the SHACL engine never comes to an end.
 */

import type { Store } from 'n3';

const SUB_CLASS = 'http://www.w3.org/2000/01/rdf-schema#subClassOf';

/** The address of a class that is, by any number of steps, a subclass of itself. */
export function findRing(graph: Store): string | undefined {
  return graph.getSubjects(SUB_CLASS, null, null).find((start) => {
    const above = new Map(graph.getObjects(start, SUB_CLASS, null).map((node) => [node.id, node]));
    // A map gives the entries that are added while it is walked, each one time.
    for (const node of above.values()) {
      for (const next of graph.getObjects(node, SUB_CLASS, null)) {
        above.set(next.id, next);
      }
    }
    return above.has(start.id);
  })?.value;
}
