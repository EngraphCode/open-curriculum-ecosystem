/**
 * The place of each derived property in the closed lists: a plan of its class has it once the relations
 * have run, so the closed shape of the class has to let it stand.
 *
 * @packageDocumentation
 */

import { blankNode, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import type { ReadyRelation } from '@oaknational/graph-validate';

import {
  OWL_UNION_OF,
  RDF_FIRST,
  RDF_NIL,
  RDF_REST,
  RDFS_DOMAIN,
  RDFS_SUB_CLASS_OF,
  SHACL,
} from './vocabulary.js';

const IGNORED = `${SHACL}ignoredProperties`;

/** Every property that a relation makes, by its address. */
export const madeBy = (relations: readonly ReadyRelation[]): ReadonlySet<string> =>
  new Set(relations.flatMap(({ makes }) => makes.map(({ predicate }) => predicate)));

/** The values that one property has of a node. */
const valuesOf = (quads: readonly Quad[], subject: string, property: string): readonly string[] =>
  quads
    .filter((one) => one.subject.value === subject && one.predicate.value === property)
    .map(({ object }) => object.value);

/** All that is reached from a node by some properties, itself among it. */
function reached(
  quads: readonly Quad[],
  start: string,
  properties: readonly string[],
): ReadonlySet<string> {
  // A set that grows while it is walked, so that each node is read once.
  const nodes = new Set([start]);
  for (const node of nodes) {
    for (const value of properties.flatMap((property) => valuesOf(quads, node, property))) {
      nodes.add(value);
    }
  }
  return nodes;
}

/** Every class in the domain of a property: the one that is named, or each member of a union. */
function domainOf(terms: readonly Quad[], property: string): ReadonlySet<string> {
  return new Set(
    valuesOf(terms, property, RDFS_DOMAIN).flatMap((domain) => [
      ...reached(terms, domain, [OWL_UNION_OF, RDF_REST, RDF_FIRST]),
    ]),
  );
}

/** One list with a property put before all that it held, as statements. */
function withPlace(
  shape: Quad['subject'],
  list: Quad['object'],
  property: string,
): readonly Quad[] {
  // A label for each pair of the two, in the signs that a label may hold.
  const cell = blankNode(`${shape.value}--${property}`.replaceAll(/[^A-Za-z0-9]/gu, '-'));
  return [
    quad(shape, namedNode(IGNORED), cell),
    quad(cell, namedNode(RDF_FIRST), namedNode(property)),
    quad(cell, namedNode(RDF_REST), list),
  ];
}

/**
 * The shapes, with each derived property in the closed list of every class of its `rdfs:domain`. No
 * file of shapes names it, and the list follows the domain, so neither can fall behind the other.
 */
export function withDerivedPlaces(
  shapes: readonly Quad[],
  terms: readonly Quad[],
  made: ReadonlySet<string>,
): readonly Quad[] {
  let placed = shapes;
  for (const property of made) {
    const domain = domainOf(terms, property);
    const isIn = (shape: string): boolean =>
      valuesOf(shapes, shape, `${SHACL}targetClass`).some((target) =>
        [...reached(terms, target, [RDFS_SUB_CLASS_OF])].some((one) => domain.has(one)),
      );
    const closed = shapes.filter(
      ({ subject, predicate, object }) =>
        predicate.value === `${SHACL}closed` && object.value === 'true' && isIn(subject.value),
    );
    for (const { subject } of closed) {
      const isList = (one: Quad): boolean =>
        one.subject.value === subject.value && one.predicate.value === IGNORED;
      const list = placed.find(isList)?.object ?? namedNode(RDF_NIL);
      placed = [...placed.filter((one) => !isList(one)), ...withPlace(subject, list, property)];
    }
  }
  return placed;
}
