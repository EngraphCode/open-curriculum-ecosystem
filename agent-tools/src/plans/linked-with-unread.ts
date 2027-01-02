/**
 * What may follow from a file that is left out of a run: the ids that stand in it, to which a link may
 * lead, and the files that are linked with it or stand below it.
 *
 * @packageDocumentation
 */

import { idsStandingIn, type PlanOrigin } from '@oaknational/graph-ingest/front-matter';

import type { PlanningGraph, RunSet } from './build-graph.js';
import { idsGivenIn, idsOfFile, isRecordText } from './find-plans.js';
import { isGoalFile } from './goals/goal-files.js';
import { inOrder } from './in-order.js';
import { linksUpward } from './links-upward.js';
import { fileOf, placeInFile, type Place } from './places.js';
import { isTurtle } from './turtle-page.js';
import type { UnreadIn } from './unread.js';
import { PLAN_BASE } from './vocabulary.js';
import { addressesOf, withoutFiles } from './without-files.js';

/** A file that is left out, with its text as far as that can be had, and the id that it had on main. */
interface LeftOut extends PlanOrigin {
  readonly text?: string;
  readonly idBefore?: string;
  /** Its path from the folder of plans. */
  readonly pathInGraph?: string;
}

/** A file of a graph, with each file that it is linked with and that could not be read whole. */
export interface LinkedWithUnread extends Place {
  readonly unread: readonly Place[];
}

const addressOf = (id: string): string => `${PLAN_BASE}${id}`;

/**
 * Every id that stands in this file, given there or linked to. Where its text gives its plan none, or nothing of it
 * can be had, the file is known by what main held of it too, if it is on main.
 */
function idsIn(file: LeftOut, main: RunSet['main']): readonly string[] {
  const standing = idsStandingIn(file.text ?? '');
  const before = new Set(idsOfFile(file).filter((id) => !standing.includes(id)));
  const held = before.size === 0 ? [] : main.flatMap((graph) => [...addressesOf(graph, before)]);
  return [...standing, ...before, ...held.map((address) => address.slice(PLAN_BASE.length))];
}

/** A file that is known from the start not to be a plan, as a page. Turtle of which no page was made has no text of one. */
const asPage = ({
  repository,
  path,
  pathInGraph,
  idBefore,
  text = '',
}: UnreadIn): RunSet['plans'][number] => ({
  repository,
  path,
  ...(pathInGraph !== undefined && { pathInGraph }),
  ...(idBefore !== undefined && { idBefore }),
  text: isTurtle(path) ? '' : text,
  isRecord: isRecordText(text),
});

/**
 * A run without the files that are known from the start not to be read, with the ids that stand in them, and
 * with each of them apart, for what can be read of it. A plan that the loader will refuse, since its text gives no id,
 * is known by the one that main has for it, so that no link to it is called broken. What else main held in a file
 * counts only where no text of it can be had: a part that is gone from a text that is there is gone.
 */
export function withoutUnread(run: RunSet): RunSet {
  const { unread = [], plans, main } = run;
  const withNone = plans.filter(({ text }) => idsGivenIn(text).length === 0);
  const idsOf = (file: LeftOut): readonly string[] =>
    file.text === undefined ? idsIn(file, main) : [...idsStandingIn(file.text), ...idsOfFile(file)];
  return {
    ...withoutFiles(run, unread),
    withFault: unread.map(asPage),
    idsElsewhere: new Set([...unread, ...withNone].flatMap(idsOf)),
  };
}

/** The files of a run that are not in what is left of it. */
function filesLeftOut(whole: RunSet, left: RunSet): readonly LeftOut[] {
  const filesOf = ({ plans, records, goals = [] }: RunSet): readonly LeftOut[] => [
    ...plans,
    ...records,
    ...goals,
  ];
  const stays = new Set(filesOf(left).map(fileOf));
  return [...(whole.unread ?? []), ...filesOf(whole).filter((file) => !stays.has(fileOf(file)))];
}

/**
 * Each file of a run that what is left of it does not have, and of which the graph has no part either, in the
 * order of the names.
 */
export function outWhole(
  whole: RunSet,
  left: RunSet,
  { inPart = [] }: Pick<PlanningGraph, 'inPart'>,
): readonly Place[] {
  const isInPart = new Set(inPart.map(fileOf));
  return [...new Set(filesLeftOut(whole, left).map(fileOf))]
    .filter((place) => !isInPart.has(place))
    .toSorted(inOrder)
    .map((place) => ({ place }));
}

/** The links of a graph from what they lead to, made once for all the files that are left out. */
interface LinksBack {
  /** What names an address, by that address. */
  readonly holders: ReadonlyMap<string, readonly string[]>;
  /** The files that name a file, or an address in none, above them. */
  readonly under: ReadonlyMap<string, readonly PlanOrigin[]>;
}

function put<T>(into: Map<string, T[]>, key: string, value: T): void {
  const held = into.get(key);
  if (held === undefined) {
    into.set(key, [value]);
  } else {
    held.push(value);
  }
}

/** The file that an address stands in, or the address itself where it stands in none of the graph. */
function nodeOf(address: string, { origins }: Pick<PlanningGraph, 'origins'>): string {
  const origin = origins.get(address);
  return origin === undefined ? address : fileOf(origin);
}

function linksBack(graph: PlanningGraph): LinksBack {
  const holders = new Map<string, string[]>();
  for (const { subject, object } of graph.stated) {
    put(holders, object.value, subject.value);
  }
  const under = new Map<string, PlanOrigin[]>();
  for (const { from, to } of linksUpward(graph)) {
    put(under, nodeOf(to, graph), from);
  }
  return { holders, under };
}

/**
 * The files below these, at any depth, by what each serves or restores. A rule that follows the way up from one
 * of them ends where a file that is left out would stand.
 */
function filesBelow(
  nodes: readonly string[],
  { under }: Pick<LinksBack, 'under'>,
): readonly PlanOrigin[] {
  const below: PlanOrigin[] = [];
  const reached = new Set(nodes);
  // A set that grows while it is gone through gives what was added too, so a file below a file is found.
  for (const node of reached) {
    for (const file of under.get(node) ?? []) {
      below.push(file);
      reached.add(fileOf(file));
    }
  }
  return below;
}

/** The files of a graph below these files, at any depth. */
export const filesBelowFiles = (
  files: readonly string[],
  graph: PlanningGraph,
): readonly string[] => filesBelow(files, linksBack(graph)).map(fileOf);

/**
 * The files that are left out, that give no id, and that main knew by none. Nobody can say of a link that leads nowhere
 * that it does not lead to one of these. A file of goals gives each goal an id, and no plan.
 */
export function filesWithNoId(whole: RunSet, left: RunSet): readonly Place[] {
  const goals = new Set((whole.goals ?? []).map(fileOf));
  const isOfGoals = (file: LeftOut): boolean =>
    goals.has(fileOf(file)) || isGoalFile(file.pathInGraph ?? '');
  return filesLeftOut(whole, left)
    .filter(
      (file) => (isOfGoals(file) ? idsStandingIn(file.text ?? '') : idsOfFile(file)).length === 0,
    )
    .map((file) => ({ place: fileOf(file) }));
}

/** The files of a graph that are linked with one that is left out, each as often as it is. */
function linkedWith(
  file: LeftOut,
  givenInAny: ReadonlySet<string>,
  links: LinksBack,
  { main }: RunSet,
  graph: PlanningGraph,
): readonly PlanOrigin[] {
  const { origins } = graph;
  const own = fileOf(file);
  const isElsewhere = (address: string): boolean =>
    ![address, own].includes(nodeOf(address, graph));
  const standing = new Set(idsStandingIn(file.text ?? ''));
  // What main held here and another file has now went there, where the text shows that it is here no more.
  const addresses = idsIn(file, main)
    .filter((id) => file.text === undefined || standing.has(id) || !isElsewhere(addressOf(id)))
    .map(addressOf);
  const given = new Set(idsOfFile(file).map(addressOf));
  // A link to what this file gives leads here, also where another file gives the same. Any other leads to the file that gives it.
  const here = addresses.filter(
    (address) => given.has(address) || (!isElsewhere(address) && !givenInAny.has(address)),
  );
  const holders = here.flatMap((address) => links.holders.get(address) ?? []);
  const linked = [...addresses, ...holders].flatMap((address) => origins.get(address) ?? []);
  return [
    ...linked,
    ...filesBelow(
      here.map((address) => nodeOf(address, graph)),
      links,
    ),
  ];
}

/**
 * Each file of a graph that is linked with one that was left out of its run, whichever of the two names the
 * other, and each that stands below such a one, in the order of the names, and with each such one. One that was read
 * in part is in the graph, and counts as left out all the same, since not all that it says is known.
 */
export function linkedWithLeftOut(
  whole: RunSet,
  left: RunSet,
  graph: PlanningGraph,
): readonly LinkedWithUnread[] {
  const leftOut = filesLeftOut(whole, left);
  const out = new Set(leftOut.map(fileOf));
  const givenInAny = new Set(leftOut.flatMap((file) => idsOfFile(file).map(addressOf)));
  const links = linksBack(graph);
  const linked = new Map<string, { readonly origin: PlanOrigin; readonly unread: Set<Place> }>();
  for (const file of leftOut) {
    const unread = placeInFile(file, graph);
    for (const origin of linkedWith(file, givenInAny, links, whole, graph)) {
      const known = linked.get(fileOf(origin)) ?? { origin, unread: new Set() };
      linked.set(fileOf(origin), known);
      known.unread.add(unread);
    }
  }
  return [...linked]
    .filter(([place]) => !out.has(place))
    .toSorted(([a], [b]) => inOrder(a, b))
    .map(([, { origin, unread }]) => ({
      ...placeInFile(origin, graph),
      unread: [...unread].toSorted((a, b) => inOrder(a.place, b.place)),
    }));
}
