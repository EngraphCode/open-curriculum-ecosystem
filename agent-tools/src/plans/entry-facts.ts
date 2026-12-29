/**
 * What the files of plans say of the entries that their prose stands in, as statements for the graph.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import type { PlanOrigin, PlanText } from '@oaknational/graph-ingest/front-matter';

import type { WithEntries } from './file-system.js';

/** A plan as the text of its page, with what its file says of its entries. */
export interface PlanWithEntries extends PlanText, WithEntries {}

/** All that is said of the entries of some plans, of the waits that they tell and of the orders of lists. */
export const entryFacts = (plans: readonly PlanWithEntries[]): readonly Quad[] =>
  plans.flatMap(({ setAside = [] }) => setAside);

/** The file of each entry, wait and order of a list, so that a fault in one is told with its file. */
export const entryOrigins = (plans: readonly PlanWithEntries[]): ReadonlyMap<string, PlanOrigin> =>
  new Map(
    plans.flatMap(({ repository, path, setAside = [] }) =>
      setAside.map(({ subject }) => [subject.value, { repository, path }] as const),
    ),
  );
