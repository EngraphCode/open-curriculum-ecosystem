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

/** What a rule can be broken by. A nameless part and a text have no address. */
type Subject = NamedNode | BlankNode | Literal;

/** One place, and what helps to find it there. */
export interface Place {
  /**
   * `<repository>/<path>`; a repository's name alone; `all plans`, for a class;
   * or `in no plan (<value>)`, with the value as written, for what no plan holds
   * and for what the ontology itself describes, such as a theme.
   */
  readonly place: string;
  /** The title of the plan, where the subject has no address and the plan holds it. */
  readonly title?: string;
  /** The field that holds such a subject, by itself or in a list. */
  readonly heldBy?: string;
}

/** A place as a case names it: without the title, which may change while the place does not. */
export function placeName({ place, heldBy }: Place): string {
  return heldBy === undefined ? place : `${place} [${heldBy}]`;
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
      const heldBy = lastPartOf(predicate.value);
      const title = titleOf(place, graph);
      found.set(
        `${place} ${heldBy}`,
        title === undefined ? { place, heldBy } : { place, heldBy, title },
      );
    }
  }
  return [...found.values()];
}

function hasType(address: string, type: string, { quads }: PlanningGraph): boolean {
  return quads.some(
    ({ subject, predicate, object }) =>
      subject.value === address && predicate.value === RDF_TYPE && object.value === type,
  );
}

const inNoPlan = (value: string): string => `in no plan (${value})`;

/**
 * The place of an address: the file of a plan or of a part of one, a repository
 * that was read, or a class. Any other address that the graph describes is
 * described by the ontology or by the data of a case, so the fault is there, and
 * not in the plans that carry it. A repository that a plan only names is a value.
 */
function placeOfAddress({ value }: NamedNode, graph: PlanningGraph): string | undefined {
  const origin = graph.origins.get(value);
  if (origin !== undefined) {
    return fileOf(origin);
  }
  if (hasType(value, `${PLAN}Repository`, graph)) {
    return value.slice(REPOSITORY_BASE.length);
  }
  if (hasType(value, OWL_CLASS, graph)) {
    return 'all plans';
  }
  return graph.quads.some(({ subject }) => subject.value === value) ? inNoPlan(value) : undefined;
}

/**
 * Every place of the subject of a finding: at least one, and more where several
 * plans hold the same value.
 *
 * The label of a nameless part is never given, since it differs between runs.
 */
export function placesOf(subject: Subject, graph: PlanningGraph): readonly Place[] {
  const place = subject.termType === 'NamedNode' ? placeOfAddress(subject, graph) : undefined;
  if (place !== undefined) {
    return [{ place }];
  }
  const holders = holdersOf(subject, graph);
  if (holders.length > 0) {
    return holders;
  }
  const value = subject.termType === 'BlankNode' ? 'a part with no name' : subject.value;
  return [{ place: inNoPlan(value) }];
}
