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
import {
  OWL_CLASS,
  PLAN,
  PLAN_REPOSITORY,
  RDF_FIRST,
  RDF_REST,
  RDF_TYPE,
  REPOSITORY_BASE,
} from './vocabulary.js';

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
  /** The id of a criterion or of another part with an address, such as `#c3`, in that file. */
  readonly part?: string;
  /** The title of the plan, where the subject has no address and the plan holds it. */
  readonly title?: string;
  /** The field that holds such a subject, by itself or in a list, as a plan writes it. */
  readonly heldBy?: string;
}

/** A place as a case names it: by its file, without the title and the part's id. */
export function placeName({ place, heldBy }: Place): string {
  return heldBy === undefined ? place : `${place} [${heldBy}]`;
}

/** A file as every message and every case names it: `<repository>/<path>`. */
export const fileOf = ({ repository, path }: PlanOrigin): string => `${repository}/${path}`;

/** The part of an address after its last `#` or `/`. */
export function lastPartOf(address: string): string {
  return address.slice(Math.max(address.lastIndexOf('#'), address.lastIndexOf('/')) + 1);
}

/** The word that a plan has for a property, or the property's own name where it has none. */
export function wordFor(property: string, { words }: PlanningGraph): string {
  return words.get(property) ?? lastPartOf(property);
}

/** The id of a part, where the address is that of a part and not of a whole plan. */
function partOf(address: string): Pick<Place, 'part'> {
  const at = address.lastIndexOf('#');
  return at === -1 ? {} : { part: address.slice(at) };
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
      const heldBy = wordFor(predicate.value, graph);
      const title = titleOf(place, graph);
      const own = holder.termType === 'NamedNode' ? partOf(holder.value) : {};
      found.set(`${place}${own.part ?? ''} ${heldBy}`, {
        place,
        ...own,
        heldBy,
        ...(title !== undefined && { title }),
      });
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
function placeOfAddress({ value }: NamedNode, graph: PlanningGraph): Place | undefined {
  const origin = graph.origins.get(value);
  if (origin !== undefined) {
    return { place: fileOf(origin), ...partOf(value) };
  }
  if (hasType(value, PLAN_REPOSITORY, graph)) {
    return { place: value.slice(REPOSITORY_BASE.length) };
  }
  if (hasType(value, OWL_CLASS, graph)) {
    return { place: 'all plans' };
  }
  return graph.quads.some(({ subject }) => subject.value === value)
    ? { place: inNoPlan(value) }
    : undefined;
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
    return [place];
  }
  const holders = holdersOf(subject, graph);
  if (holders.length > 0) {
    return holders;
  }
  const value = subject.termType === 'BlankNode' ? 'a part with no name' : subject.value;
  return [{ place: inNoPlan(value) }];
}
