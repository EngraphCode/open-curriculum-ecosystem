/**
 * What is found while a file could not be read whole, and may follow from that alone. It is told apart from
 * what is certain, with the files that it may follow from, so that nothing that is found is dropped.
 *
 * @packageDocumentation
 */

import type { Finding } from '@oaknational/graph-validate';

import type { PlanningGraph } from './build-graph.js';
import { inOrder } from './in-order.js';
import { unreadOfNoFile } from './in-no-file.js';
import { filesBelowFiles, type LinkedWithUnread } from './linked-with-unread.js';
import { fileOf, placeInFile, type Place } from './places.js';

/** What is found, with each file that could not be read whole and that it may follow from. */
export type NotCertain<T> = T & {
  readonly mayFollowFrom: readonly Place[];
  /** Given where it asks for a review, and would be no error if it were certain. */
  readonly asksForReview?: true;
};

/** What of a run could not be read whole, as far as what the rules find may follow from it. */
interface BesideUnread {
  /** Each file that is linked with one that could not be read whole. */
  readonly linked: readonly LinkedWithUnread[];
  /** Each file left out that gives no id, and that main knew by none. It may be any plan that is missed. */
  readonly withNoId: readonly Place[];
  /** Each file with a link that leads nowhere. */
  readonly nowhere: readonly string[];
  /** Each file that the rules were given nothing of. */
  readonly leftOutWhole: readonly Place[];
  /** The address of each rule that judges over every plan. */
  readonly overEveryPlan: ReadonlySet<string>;
}

const ALL_READ: BesideUnread = {
  linked: [],
  withNoId: [],
  nowhere: [],
  leftOutWhole: [],
  overEveryPlan: new Set(),
};

/** From which files that could not be read whole a finding may follow. */
export interface Doubt {
  /** By the file in which it is found, or by the place of what stands in none. */
  readonly at: ReadonlyMap<string, readonly Place[]>;
  /** The same for what is found of a plan that only main has. */
  readonly ofMainAlone: readonly Place[];
  /** The same for what a rule finds that judges over every plan, wherever that is, by the address of the rule. */
  readonly ofRule: ReadonlyMap<string, readonly Place[]>;
}

/** Say of each file of a graph from which others that could not be read whole a finding in it may follow. */
export function doubtIn(
  graph: PlanningGraph,
  { linked, withNoId, nowhere, leftOutWhole, overEveryPlan }: BesideUnread = ALL_READ,
): Doubt {
  const at = new Map<string, readonly Place[]>(
    linked.map(({ place, unread }) => [place, unread] as const),
  );
  const mayMiss = withNoId.length === 0 ? [] : [...nowhere, ...filesBelowFiles(nowhere, graph)];
  for (const place of new Set(mayMiss)) {
    const known = at.get(place) ?? [];
    const names = new Set(known.map((one) => one.place));
    at.set(place, [...known, ...withNoId.filter((one) => !names.has(one.place))]);
  }
  for (const file of graph.inPart ?? []) {
    at.set(fileOf(file), [placeInFile(file, graph)]);
  }
  unreadOfNoFile(graph, at).forEach((unread, place) => at.set(place, unread));
  const inPart = (graph.inPart ?? []).map((file) => placeInFile(file, graph));
  const all = [...inPart, ...leftOutWhole].toSorted((a, b) => inOrder(a.place, b.place));
  const ofRule = new Map([...overEveryPlan].map((rule) => [rule, all] as const));
  return { at, ofMainAlone: withNoId, ofRule };
}

/**
 * Tell of a finding in a file from which others it may follow, of which there are none where it is certain. One of a
 * plan that only main has is placed where a plan of today names it, and is true whatever more stands in
 * that file. One of a rule that judges over every plan may follow from any file. One of a rule whose query cannot be
 * filled is a fault of the query.
 */
export function followsFrom(
  { onMain, origins }: Pick<PlanningGraph, 'onMain' | 'origins'>,
  { at, ofMainAlone, ofRule }: Doubt,
): (finding: Pick<Finding, 'rule' | 'subject' | 'notFilled'>, place: string) => readonly Place[] {
  const then = new Set(onMain.map(({ subject }) => subject.value));
  return ({ rule, subject, notFilled }, place) => {
    if (notFilled === true) {
      return [];
    }
    const ofAny = ofRule.get(rule) ?? [];
    if (ofAny.length > 0) {
      return ofAny;
    }
    const isOfMainAlone = then.has(subject.value) && !origins.has(subject.value);
    return isOfMainAlone ? ofMainAlone : (at.get(place) ?? []);
  };
}

/** A finding at one place, with its kind and the files from which it may follow. */
interface Sourced<T> {
  readonly fault: T;
  readonly severity: Finding['severity'];
  readonly mayFollowFrom: readonly Place[];
}

/** What is found, in the two kinds of what is certain, and apart from them what is not. */
export interface Parted<T> {
  readonly faults: readonly T[];
  readonly toReview: readonly T[];
  readonly notCertain: readonly NotCertain<T>[];
}

/** Part what the rules find. Each finding goes to one of the three, and none is dropped. */
export function partFindings<T>(told: readonly Sourced<T>[]): Parted<T> {
  const certainOf = (kind: Finding['severity']): readonly T[] =>
    told
      .filter(({ severity, mayFollowFrom }) => severity === kind && mayFollowFrom.length === 0)
      .map(({ fault }) => fault);
  return {
    faults: certainOf('error'),
    toReview: certainOf('warning'),
    notCertain: told
      .filter(({ mayFollowFrom }) => mayFollowFrom.length > 0)
      .map(({ fault, severity, mayFollowFrom }) => ({
        ...fault,
        mayFollowFrom,
        ...(severity === 'warning' && { asksForReview: true as const }),
      })),
  };
}

/** What is told of a file in reading it. */
interface ToldOfReading {
  readonly place: string;
  readonly rule: string;
  readonly isOnMain?: true;
}

/** Whether what is told of a file is that a link of today leads nowhere, which leaves the file itself readable. */
const isNowhere = ({ rule, isOnMain }: ToldOfReading): boolean =>
  rule === 'links-nowhere' && isOnMain !== true;

/**
 * Part what was found in reading: a link that leads nowhere is not certain while a file is left out that gives no id.
 * All else is an error.
 */
export function partReading<T extends ToldOfReading>(
  told: readonly T[],
  withNoId: readonly Place[],
): { readonly ofReading: readonly T[]; readonly notCertain: readonly NotCertain<T>[] } {
  return withNoId.length === 0
    ? { ofReading: told, notCertain: [] }
    : {
        ofReading: told.filter((fault) => !isNowhere(fault)),
        notCertain: told.filter(isNowhere).map((fault) => ({ ...fault, mayFollowFrom: withNoId })),
      };
}

/** The files with a link that leads nowhere. */
export const withLinkNowhere = (told: readonly ToldOfReading[]): readonly string[] =>
  told.filter(isNowhere).map(({ place }) => place);
