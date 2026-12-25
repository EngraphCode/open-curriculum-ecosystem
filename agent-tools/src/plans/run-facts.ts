/**
 * What the program finds out about a run, as statements that a rule can ask for:
 * the repositories read, the places that the plans name and that are there, and
 * the class of each part of a plan.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';

import type { PlaceFinder } from './find-places.js';
import { PLAN, PLANNING, RDF_TYPE, RDFS_RANGE, RDFS_SUB_PROPERTY_OF } from './vocabulary.js';

const HOLDS = `${PLAN}holds`;

/** The fields whose value is a place that has to be there: a file, or a folder that ends in `/`. */
const PLACES: ReadonlySet<string> = new Set([`${PLAN}path`, `${PLAN}runs`, `${PLAN}script`]);

const ofTheRun = (property: string, value: string): Quad =>
  quad(namedNode(PLANNING), namedNode(`${PLAN}${property}`), literal(value));

/** The class in the range of each relationship by which a plan holds a part. */
export function classesOfParts(terms: readonly Quad[]): ReadonlyMap<string, string> {
  const holding = new Set(
    terms
      .filter(
        ({ predicate, object }) =>
          predicate.value === RDFS_SUB_PROPERTY_OF && object.value === HOLDS,
      )
      .map(({ subject }) => subject.value),
  );
  return new Map(
    terms
      .filter(
        ({ subject, predicate, object }) =>
          predicate.value === RDFS_RANGE &&
          object.termType === 'NamedNode' &&
          holding.has(subject.value),
      )
      .map(({ subject, object }) => [subject.value, object.value]),
  );
}

/** Say of each part of a plan what it is, from the relationship that it stands under. */
export function partFacts(
  quads: readonly Quad[],
  classes: ReadonlyMap<string, string>,
): readonly Quad[] {
  return quads.flatMap(({ predicate, object }) => {
    const ofClass = classes.get(predicate.value);
    return ofClass !== undefined && object.termType === 'NamedNode'
      ? [quad(object, namedNode(RDF_TYPE), namedNode(ofClass))]
      : [];
  });
}

/** Say which repositories were read, which have their files looked in, and which places are there. */
export async function runFacts(
  quads: readonly Quad[],
  repositories: readonly string[],
  places: PlaceFinder,
): Promise<readonly Quad[]> {
  const named = new Set(
    quads.filter(({ predicate }) => PLACES.has(predicate.value)).map(({ object }) => object.value),
  );
  const found: Quad[] = [];
  for (const place of named) {
    if (await places.isThere(place)) {
      found.push(ofTheRun('findsPlace', place));
    }
  }
  return [
    ...repositories.map((repository) => ofTheRun('readsRepository', repository)),
    ...places.repositories.map((repository) => ofTheRun('readsFilesOf', repository)),
    ...found,
  ];
}
