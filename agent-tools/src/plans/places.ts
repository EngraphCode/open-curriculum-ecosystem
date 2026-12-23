/**
 * Where the author of a plan has to look for what a rule found.
 *
 * @packageDocumentation
 */

import {
  equals,
  type BlankNode,
  type Literal,
  type NamedNode,
  type Quad,
} from '@oaknational/graph-core/term';
import type { PlanOrigin } from '@oaknational/graph-ingest/front-matter';

import type { PlanningGraph } from './build-graph.js';
import { OWL_CLASS, PLAN, RDF_FIRST, RDF_REST, RDF_TYPE, REPOSITORY_BASE } from './vocabulary.js';

/** What a rule can be broken by. A text has no address of its own. */
type Subject = NamedNode | BlankNode | Literal;

/** One place, and what helps to find it there. */
export interface Place {
  /**
   * `<repository>/<path>`; a repository's name alone; `all plans`, for a class;
   * or `in no plan`, with the value as written.
   */
  readonly place: string;
  /** The title of the plan, where the subject is a value that the plan holds. */
  readonly title?: string;
  /** The field that holds the subject, where the subject is such a value. */
  readonly field?: string;
}

const fileOf = ({ repository, path }: PlanOrigin): string => `${repository}/${path}`;

/** The part of an address after its last `#` or `/`. */
export function lastPartOf(address: string): string {
  return address.slice(Math.max(address.lastIndexOf('#'), address.lastIndexOf('/')) + 1);
}

function titleOf(file: string, { quads, origins }: PlanningGraph): string | undefined {
  return quads.find(({ subject, predicate }) => {
    const origin = origins.get(subject.value);
    return predicate.value === `${PLAN}title` && origin !== undefined && fileOf(origin) === file;
  })?.object.value;
}

/** The statements whose value this is, by itself or as a member of a list. */
function statementsWith(subject: Subject, quads: readonly Quad[]): readonly Quad[] {
  const holding: Quad[] = [];
  const waiting: Subject[] = [subject];
  for (const held of waiting) {
    for (const statement of quads.filter(({ object }) => equals(object, held))) {
      if (![RDF_FIRST, RDF_REST].includes(statement.predicate.value)) {
        holding.push(statement);
      } else if (!waiting.some((cell) => equals(cell, statement.subject))) {
        waiting.push(statement.subject);
      }
    }
  }
  return holding;
}

/** The files and fields that hold a value, each once. */
function holdersOf(subject: Subject, graph: PlanningGraph): readonly Place[] {
  const found = new Map<string, Place>();
  for (const { subject: holder, predicate } of statementsWith(subject, graph.quads)) {
    const origin = graph.origins.get(holder.value);
    if (origin !== undefined) {
      const place = fileOf(origin);
      const field = lastPartOf(predicate.value);
      const title = titleOf(place, graph);
      found.set(
        `${place} ${field}`,
        title === undefined ? { place, field } : { place, field, title },
      );
    }
  }
  return [...found.values()];
}

function isClass(subject: Subject, { quads }: PlanningGraph): boolean {
  return quads.some(
    (statement) =>
      equals(statement.subject, subject) &&
      statement.predicate.value === RDF_TYPE &&
      statement.object.value === OWL_CLASS,
  );
}

/** The place of an address that stands for itself: a plan or a part of one, a repository, a class. */
function ownPlaceOf(subject: NamedNode | BlankNode, graph: PlanningGraph): string | undefined {
  const origin = graph.origins.get(subject.value);
  if (origin !== undefined) {
    return fileOf(origin);
  }
  if (subject.value.startsWith(REPOSITORY_BASE)) {
    return subject.value.slice(REPOSITORY_BASE.length);
  }
  return isClass(subject, graph) ? 'all plans' : undefined;
}

/**
 * Every place of the subject of a finding: at least one, and more where several
 * plans hold the same value.
 *
 * The label of a nameless part is never given, since it differs between runs.
 */
export function placesOf(subject: Subject, graph: PlanningGraph): readonly Place[] {
  const own = subject.termType === 'Literal' ? undefined : ownPlaceOf(subject, graph);
  if (own !== undefined) {
    return [{ place: own }];
  }
  const holders = holdersOf(subject, graph);
  if (holders.length > 0) {
    return holders;
  }
  const value = subject.termType === 'BlankNode' ? 'a part with no name' : subject.value;
  return [{ place: `in no plan: ${value}` }];
}
