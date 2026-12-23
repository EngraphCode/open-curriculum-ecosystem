/**
 * Looks for the class on which the SHACL engine never comes to an end.
 */

import type { Store, Term } from 'n3';

import { comesBack } from './rings.js';

const SUB_CLASS = 'http://www.w3.org/2000/01/rdf-schema#subClassOf';

/** The address of a class that is, by any number of steps, a subclass of itself. */
export function findRing(graph: Store): string | undefined {
  return graph
    .getSubjects(SUB_CLASS, null, null)
    .find((start) => comesBack<Term>(start, (node) => graph.getObjects(node, SUB_CLASS, null)))
    ?.value;
}
