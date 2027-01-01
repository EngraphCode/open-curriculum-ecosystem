/**
 * What may follow from a file that is left out of a run: the ids that stand in it, to which a link may
 * lead, and the files that are linked with it.
 *
 * @packageDocumentation
 */

import { idsStandingIn, type PlanOrigin } from '@oaknational/graph-ingest/front-matter';

import type { PlanningGraph, RunSet } from './build-graph.js';
import { inOrder } from './in-order.js';
import { fileOf, placeInFile, type Place } from './places.js';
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

/** A run without the files that are known from the start not to be read, and with the ids that stand in them. */
export const withoutUnread = (run: RunSet): RunSet => ({
  ...withoutFiles(run, run.unread ?? []),
  idsElsewhere: idsLeftOut(run.unread ?? [], run.main),
});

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
 * Each file of a graph that is linked with one that was left out of its run, whichever of the two names the
 * other, in the order of the names.
 */
export function linkedWithLeftOut(
  whole: RunSet,
  left: RunSet,
  graph: PlanningGraph,
): readonly Place[] {
  const { origins, stated } = graph;
  const ids = idsLeftOut(filesLeftOut(whole, left), whole.main);
  const addresses = new Set([...ids].map((id) => `${PLAN_BASE}${id}`));
  // A link to what stands in a file of the graph leads to that file, and not to the one that is left out.
  const holders = stated
    .filter(({ object }) => addresses.has(object.value) && !origins.has(object.value))
    .map(({ subject }) => subject.value);
  const files = new Map(
    [...addresses, ...holders].flatMap((address) => {
      const origin = origins.get(address);
      return origin === undefined ? [] : [[fileOf(origin), origin] as const];
    }),
  );
  return [...files]
    .toSorted(([a], [b]) => inOrder(a, b))
    .map(([, origin]) => placeInFile(origin, graph));
}
