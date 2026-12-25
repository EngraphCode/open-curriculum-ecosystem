/**
 * What the program finds out about a run, as statements that a rule can ask for:
 * the repositories read, and the class of each part of a plan.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';

import type { PlaceFinder } from './find-places.js';
import { PLAN, PLANNING, RDF_TYPE, RDFS_RANGE, RDFS_SUB_PROPERTY_OF } from './vocabulary.js';

const HOLDS = `${PLAN}holds`;

const ofTheRun = (property: string, value: string): Quad =>
  quad(namedNode(PLANNING), namedNode(`${PLAN}${property}`), literal(value));

/** Every relationship by which a plan, or a part of one, holds a part. */
export const partRelationships = (terms: readonly Quad[]): ReadonlySet<string> =>
  new Set(
    terms
      .filter(
        ({ predicate, object }) =>
          predicate.value === RDFS_SUB_PROPERTY_OF && object.value === HOLDS,
      )
      .map(({ subject }) => subject.value),
  );

/** The class in the range of each relationship by which a plan holds a part. */
export function classesOfParts(terms: readonly Quad[]): ReadonlyMap<string, string> {
  const holding = partRelationships(terms);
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

/** Say which repositories were read, and which have their files looked in. */
export const runFacts = (repositories: readonly string[], places: PlaceFinder): readonly Quad[] => [
  ...repositories.map((repository) => ofTheRun('readsRepository', repository)),
  ...places.repositories.map((repository) => ofTheRun('readsFilesOf', repository)),
];

/** What the program found out, held against the terms of the ontology. */
export interface HeldFacts {
  readonly facts: readonly Quad[];
  /** The name of each property and class that has no term yet, once, in the order of the facts. */
  readonly withoutTerm: readonly string[];
}

/**
 * Keep the facts that the ontology has a term for, and name the terms that the others wait for.
 *
 * A rule can ask only for what the ontology describes, so a fact without a term is no part of the
 * graph until its term is there.
 */
export function heldFacts(facts: readonly Quad[], terms: readonly Quad[]): HeldFacts {
  const described = new Set(
    terms
      .filter(({ predicate }) => predicate.value === RDF_TYPE)
      .map(({ subject }) => subject.value),
  );
  const termOf = ({ predicate, object }: Quad): string =>
    predicate.value === RDF_TYPE ? object.value : predicate.value;
  const missing = facts.map(termOf).filter((term) => !described.has(term));
  return {
    facts: facts.filter((fact) => described.has(termOf(fact))),
    withoutTerm: [...new Set(missing)].map((term) => term.replace(PLAN, '')),
  };
}
