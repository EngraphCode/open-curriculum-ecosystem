/**
 * What may follow from a file that is left out of a run: the ids that stand in it, to which a link may
 * lead, and the files that are linked with it or stand below it.
 *
 * @packageDocumentation
 */

import { idsStandingIn, type PlanOrigin } from '@oaknational/graph-ingest/front-matter';

import type { PlanningGraph, RunSet } from './build-graph.js';
import { isRecordText } from './find-plans.js';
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
}

/**
 * Every id that stands in these files, given there or linked to. Where nothing of the text of one can be
 * had, it is known by what main held of it, if it is on main.
 */
const idsLeftOut = (files: readonly LeftOut[], main: RunSet['main']): ReadonlySet<string> =>
  new Set(
    files.flatMap(({ text, idBefore }) => {
      if (text !== undefined || idBefore === undefined) {
        return idsStandingIn(text ?? '');
      }
      const held = main.flatMap((graph) => [...addressesOf(graph, new Set([idBefore]))]);
      return [idBefore, ...held.map((address) => address.slice(PLAN_BASE.length))];
    }),
  );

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
 * with each of them apart, for what can be read of it.
 */
export function withoutUnread(run: RunSet): RunSet {
  const { unread = [], main } = run;
  return {
    ...withoutFiles(run, unread),
    withFault: unread.map(asPage),
    idsElsewhere: idsLeftOut(unread, main),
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

/**
 * The files below what has these addresses, at any depth, by what each serves or restores. A rule that
 * follows the way up from one of them ends where the file that is left out would stand.
 */
function filesBelow(addresses: readonly string[], graph: PlanningGraph): readonly PlanOrigin[] {
  const nodeOf = (address: string): string => {
    const origin = graph.origins.get(address);
    return origin === undefined ? address : fileOf(origin);
  };
  const under = new Map<string, readonly PlanOrigin[]>();
  for (const { from, to } of linksUpward(graph)) {
    under.set(nodeOf(to), [...(under.get(nodeOf(to)) ?? []), from]);
  }
  const below: PlanOrigin[] = [];
  const reached = new Set(addresses.map(nodeOf));
  // A set that grows while it is gone through gives what was added too, so a file below a file is found.
  for (const node of reached) {
    for (const file of under.get(node) ?? []) {
      below.push(file);
      reached.add(fileOf(file));
    }
  }
  return below;
}

/**
 * Each file of a graph that is linked with one that was left out of its run, whichever of the two names the
 * other, and each that stands below such a one, in the order of the names. One that was read in part is in the
 * graph, and counts as left out all the same, since not all that it says is known.
 */
export function linkedWithLeftOut(
  whole: RunSet,
  left: RunSet,
  graph: PlanningGraph,
): readonly Place[] {
  const { origins, stated } = graph;
  const leftOut = filesLeftOut(whole, left);
  const out = new Set(leftOut.map(fileOf));
  const isIn = (origin: PlanOrigin | undefined): origin is PlanOrigin =>
    origin !== undefined && !out.has(fileOf(origin));
  const addresses = [...idsLeftOut(leftOut, whole.main)].map((id) => `${PLAN_BASE}${id}`);
  // A link to what stands in another file of the graph leads to that file, and not to the one that is left out.
  const elsewhere = new Set(addresses.filter((address) => !isIn(origins.get(address))));
  const holders = stated
    .filter(({ object }) => elsewhere.has(object.value))
    .map(({ subject }) => subject.value);
  const linked = [...addresses, ...holders].map((address) => origins.get(address));
  const files = new Map(
    [...linked, ...filesBelow([...elsewhere], graph)]
      .filter(isIn)
      .map((origin) => [fileOf(origin), origin]),
  );
  return [...files]
    .toSorted(([a], [b]) => inOrder(a, b))
    .map(([, origin]) => placeInFile(origin, graph));
}
