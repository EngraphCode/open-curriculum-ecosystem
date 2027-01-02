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

import {
  OWL_CLASS,
  PLAN,
  PLAN_BASE,
  PLANNING,
  RDF_FIRST,
  RDF_REST,
  RDF_TYPE,
  RDFS_LABEL,
} from './vocabulary.js';

/** What of the graph of the plans a place is found by. */
interface PlanningGraph {
  readonly quads: readonly Quad[];
  /** The file of every plan and of what stands in one, by its value. */
  readonly origins: ReadonlyMap<string, PlanOrigin>;
  /** The address of each file's own plan or record, and of none of its parts. */
  readonly wholes: ReadonlySet<string>;
  /** The word that a plan has for a property, by the property's address. */
  readonly words: ReadonlyMap<string, string>;
}

/** What a rule can be broken by. A nameless part and a text have no address. */
type Subject = NamedNode | BlankNode | Literal;

/** One place, and what helps to find it there. */
export interface Place {
  /**
   * `<repository>/<path>`; `all plans`, for a class and for the run as a whole;
   * or `in no plan (<value>)`, with the value as written, for what no plan holds
   * and for what the ontology itself describes, such as a theme.
   */
  readonly place: string;
  /** The place as a person is told it, where the place itself has an address in it. */
  readonly inWords?: string;
  /** The id of a criterion or of another part, in that file. */
  readonly part?: string;
  /** The title of the plan. */
  readonly title?: string;
  /**
   * The field that holds a subject with no address, by itself or in a list, as a plan writes it,
   * where a plan has a word for it.
   */
  readonly heldBy?: string;
}

/** A place as a case names it: by its file, without the title and the part's id. */
export function placeName({ place, heldBy }: Place): string {
  return heldBy === undefined ? place : `${place} [${heldBy}]`;
}

/** A file as every message and every case names it: `<repository>/<path>`. */
export const fileOf = ({ repository, path }: PlanOrigin): string => `${repository}/${path}`;

/** The part of an address after its last `#` or `/`. */
function lastPartOf(address: string): string {
  return address.slice(Math.max(address.lastIndexOf('#'), address.lastIndexOf('/')) + 1);
}

/** The id of a part, by an address that a plan holds, or nothing where it is that of a whole plan. */
function partOf(address: string, { wholes }: PlanningGraph): Pick<Place, 'part'> {
  return wholes.has(address) ? {} : { part: address.slice(PLAN_BASE.length) };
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
      const heldBy = graph.words.get(predicate.value);
      const title = titleOf(place, graph);
      const own = holder.termType === 'NamedNode' ? partOf(holder.value, graph) : {};
      found.set(`${place}${own.part ?? ''} ${predicate.value}`, {
        place,
        ...own,
        ...(heldBy !== undefined && { heldBy }),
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

/** The label of a thing that the ontology describes. */
export const labelOf = (
  address: string,
  { quads }: Pick<PlanningGraph, 'quads'>,
): string | undefined =>
  quads.find(
    ({ subject, predicate }) => subject.value === address && predicate.value === RDFS_LABEL,
  )?.object.value;

/** The place of a value that no plan holds. */
export const inNoPlan = (value: string): string => `in no plan (${value})`;

/** An address that no plan holds, told by its label, or by the last part of it. */
const addressInNoPlan = (address: string, graph: PlanningGraph): Place => ({
  place: inNoPlan(address),
  inWords: inNoPlan(labelOf(address, graph) ?? lastPartOf(address)),
});

/** The place of a file as a whole, with the title of its plan. */
export function placeInFile(origin: PlanOrigin, graph: PlanningGraph): Place {
  const place = fileOf(origin);
  const title = titleOf(place, graph);
  return { place, ...(title !== undefined && { title }) };
}

/**
 * The place of an address: the file of a plan or of a part of one, a class, or the
 * run as a whole. Any other address that the graph describes is
 * described by the ontology or by the data of a case, so the fault is there, and
 * not in the plans that carry it.
 */
function placeOfAddress({ value }: NamedNode, graph: PlanningGraph): Place | undefined {
  const origin = graph.origins.get(value);
  if (origin !== undefined) {
    return { ...placeInFile(origin, graph), ...partOf(value, graph) };
  }
  if (value === PLANNING || hasType(value, OWL_CLASS, graph)) {
    return { place: 'all plans' };
  }
  return graph.quads.some(({ subject }) => subject.value === value)
    ? addressInNoPlan(value, graph)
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
  if (subject.termType === 'NamedNode') {
    return [addressInNoPlan(subject.value, graph)];
  }
  // Nothing holds an entry or the order of a list, so one with no address is known by its file alone.
  const origin = subject.termType === 'BlankNode' ? graph.origins.get(subject.value) : undefined;
  if (origin !== undefined) {
    return [placeInFile(origin, graph)];
  }
  const value = subject.termType === 'BlankNode' ? 'a part with no name' : subject.value;
  return [{ place: inNoPlan(value) }];
}
