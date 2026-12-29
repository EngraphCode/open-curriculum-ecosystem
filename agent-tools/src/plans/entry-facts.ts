/**
 * What the files of plans say of the entries that their prose stands in, as statements for the graph.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import type { FileFault, PlanOrigin, PlanText } from '@oaknational/graph-ingest/front-matter';

import type { WithEntries } from './file-system.js';
import { fileOf } from './places.js';
import { PLAN_BASE } from './vocabulary.js';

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

/** The files that say something of each address, by the address, where one of them says it of an entry, a wait or an order. */
function filesOfEntries(
  plans: readonly PlanWithEntries[],
  origins: ReadonlyMap<string, PlanOrigin>,
): ReadonlyMap<string, ReadonlyMap<string, PlanOrigin>> {
  const files = new Map<string, Map<string, PlanOrigin>>();
  for (const { repository, path, setAside = [] } of plans) {
    const origin = { repository, path };
    for (const { subject } of setAside.filter((one) => one.subject.termType === 'NamedNode')) {
      const holder = origins.get(subject.value);
      const there =
        files.get(subject.value) ?? new Map(holder === undefined ? [] : [[fileOf(holder), holder]]);
      files.set(subject.value, there.set(fileOf(origin), origin));
    }
  }
  return files;
}

/**
 * Refuse each address of an entry, a wait or the order of a list that another file has too, for one of its
 * own or for a plan or a part of one. All that is said of an address meets in the graph, so the two would be
 * read as one thing. Each file has its fault, in the words that the loader has for the id of two plans.
 *
 * @param origins - the file of every plan and of every part of one
 */
export const entriesTwice = (
  plans: readonly PlanWithEntries[],
  origins: ReadonlyMap<string, PlanOrigin>,
): readonly FileFault[] =>
  [...filesOfEntries(plans, origins)].flatMap(([address, files]) => {
    const id = address.startsWith(PLAN_BASE) ? address.slice(PLAN_BASE.length) : address;
    return [...files].flatMap(([file, origin]): readonly FileFault[] => {
      const others = [...files.keys()].filter((other) => other !== file);
      const message = `The id ${id} is taken by ${others.join(' and ')} as well.`;
      return others.length === 0 ? [] : [{ name: 'duplicate-id', key: id, message, ...origin }];
    });
  });
