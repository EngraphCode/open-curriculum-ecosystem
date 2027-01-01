/**
 * What the program finds out about a run, as statements that a rule can ask for:
 * the repositories read, and the class of each part of a plan.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';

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

/** Which repositories were read, and of which the register of requests was. */
interface ReadRepositories {
  readonly repositories: readonly string[];
  readonly registers: readonly string[];
  /** Each folder of plans, as the key of its place. */
  readonly folders: readonly string[];
}

/** Say which repositories were read, in which folders their plans lie, which have their register read, and which their files looked in. */
export const runFacts = (
  { repositories, registers, folders }: ReadRepositories,
  places: PlaceFinder,
): readonly Quad[] => [
  ...repositories.map((repository) => ofTheRun('readsRepository', repository)),
  ...folders.map((folder) => ofTheRun('readsPlansIn', folder)),
  ...registers.map((repository) => ofTheRun('readsRequestsOf', repository)),
  ...places.repositories.map((repository) => ofTheRun('readsFilesOf', repository)),
];

/** What the program found out in a term that the ontology does not have. The ontology is at fault, and no plan. */
export interface NoTermError {
  readonly name: 'no-term';
  readonly message: string;
}

/** Refuse a run whose facts need terms that are not there, by the names of the terms. */
export const noTerm = (terms: readonly string[]): NoTermError => ({
  name: 'no-term',
  message: `The ontology has no term for what the program found out as ${terms
    .map((term) => `\`${term.replace(PLAN, '')}\``)
    .join(', ')}, so no rule could ask for it. Declare each in \`planning.ttl\`.`,
});

/**
 * Give the facts, where the ontology has a term for each of them. A rule can ask only for what the
 * ontology describes, so a fact without a term would be left out of every rule in silence.
 */
export function withTerms(
  facts: readonly Quad[],
  terms: readonly Quad[],
): Result<readonly Quad[], NoTermError> {
  const described = new Set(
    terms
      .filter(({ predicate }) => predicate.value === RDF_TYPE)
      .map(({ subject }) => subject.value),
  );
  const named = facts.map(({ predicate, object }) =>
    predicate.value === RDF_TYPE ? object.value : predicate.value,
  );
  const missing = [...new Set(named)].filter((term) => !described.has(term));
  return missing.length === 0 ? ok(facts) : err(noTerm(missing));
}
