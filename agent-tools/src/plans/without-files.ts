/**
 * A run without some of its files, so that one that cannot be read keeps no rule from the others.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import type { FrontMatterGraph, PlanOrigin } from '@oaknational/graph-ingest/front-matter';

import type { RunSet } from './build-graph.js';
import { fileOf } from './places.js';
import { PLAN_BASE } from './vocabulary.js';

/** What main held without these addresses, and without the nameless parts that only they have. A link to one of them stays. */
export function withoutIds(graph: FrontMatterGraph, ids: ReadonlySet<string>): FrontMatterGraph {
  const out = new Set(ids);
  const nameless = new Map<string, string[]>();
  for (const { subject, object } of graph.quads) {
    if (object.termType === 'BlankNode') {
      nameless.set(subject.value, [...(nameless.get(subject.value) ?? []), object.value]);
    }
  }
  // A set that grows while it is gone through gives what was added too, so a part of a part is found.
  for (const address of out) {
    nameless.get(address)?.forEach((part) => out.add(part));
  }
  const isOut = ({ subject }: Quad): boolean => out.has(subject.value);
  const kept = <T>(entries: ReadonlyMap<string, T>): ReadonlyMap<string, T> =>
    new Map([...entries].filter(([address]) => !out.has(address)));
  return {
    ...graph,
    quads: graph.quads.filter((statement) => !isOut(statement)),
    origins: kept(graph.origins),
    pages: kept(graph.pages),
  };
}

/** What main held without each plan that has one of these ids, and without all that stands in its file. */
function withoutPlans(graph: FrontMatterGraph, ids: ReadonlySet<string>): FrontMatterGraph {
  const files = new Set(
    [...ids].flatMap((id) => {
      const origin = graph.origins.get(`${PLAN_BASE}${id}`);
      return origin === undefined ? [] : [fileOf(origin)];
    }),
  );
  const addresses = [...graph.origins].filter(([, origin]) => files.has(fileOf(origin)));
  return withoutIds(graph, new Set(addresses.map(([address]) => address)));
}

/** A file that is left out of a run. */
export interface OutFile extends PlanOrigin {
  /** The id that it had on main, where it had one. */
  readonly idBefore?: string;
  /** True where only the file of main is meant, and that of today stays. */
  readonly isOnMain?: true;
}

/**
 * Leave files out of a run. What main held of a plan of today that is left out goes with it, since the
 * plan would otherwise be taken for one that is gone.
 */
export function withoutFiles(run: RunSet, out: readonly OutFile[]): RunSet {
  const today = new Set(out.filter(({ isOnMain }) => isOnMain !== true).map(fileOf));
  const either = new Set(out.map(fileOf));
  const stays = (file: PlanOrigin): boolean => !today.has(fileOf(file));
  const ids = new Set(
    [...out, ...run.plans.filter((plan) => !stays(plan))].flatMap(({ idBefore }) => idBefore ?? []),
  );
  const { plans, records, main, goals = [], goalsOnMain = [] } = run;
  return {
    ...run,
    plans: plans.filter(stays),
    records: records.filter(stays),
    goals: goals.filter(stays),
    goalsOnMain: goalsOnMain.filter((file) => !either.has(fileOf(file))),
    main: ids.size === 0 ? main : main.map((graph) => withoutPlans(graph, ids)),
  };
}

/** How many files a run has. */
export const countOfFiles = ({ plans, records, goals = [], goalsOnMain = [] }: RunSet): number =>
  plans.length + records.length + goals.length + goalsOnMain.length;
