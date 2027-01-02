/**
 * What the files of plans say of the entries that their prose stands in, as statements for the graph.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import type {
  FileFault,
  FrontMatterGraph,
  PlanOrigin,
  PlanText,
} from '@oaknational/graph-ingest/front-matter';

import type { WithEntries } from './file-system.js';
import { gainFacts, gainOrigins } from './gain-facts.js';
import { fileOf } from './places.js';
import { PLAN_BASE } from './vocabulary.js';

/** A plan as the text of its page, with what its file says of its entries. */
export interface PlanWithEntries extends PlanText, WithEntries {}

/** All that is said of the entries of some plans, of what they tell to wait or not to wait, and of the orders of lists. */
export const entryFacts = (plans: readonly PlanWithEntries[]): readonly Quad[] =>
  plans.flatMap(({ setAside = [] }) => setAside);

/** The file of each entry, wait, thing that does not wait and order of a list, so that a fault in one is told with its file. */
export const entryOrigins = (plans: readonly PlanWithEntries[]): ReadonlyMap<string, PlanOrigin> =>
  new Map(
    plans.flatMap(({ repository, path, setAside = [] }) =>
      setAside.map(({ subject }) => [subject.value, { repository, path }] as const),
    ),
  );

/** The file of each gain whose address the program makes, since its plan has a block and holds none as data. */
function madeOrigins(
  plans: readonly PlanWithEntries[],
  { quads, origins }: Pick<FrontMatterGraph, 'quads' | 'origins'>,
): ReadonlyMap<string, PlanOrigin> {
  const asData = new Set(
    plans.flatMap(({ gains = [] }) => gains.map(({ subject }) => subject.value)),
  );
  const inBlocks = quads.filter(({ subject }) => !asData.has(subject.value));
  return gainOrigins(gainFacts(inBlocks), origins);
}

/** The addresses that a file gives to its entries, its waits, what does not wait, its orders of lists and its gains. */
function addressesIn({ setAside = [], gains = [] }: PlanWithEntries): ReadonlySet<string> {
  return new Set(
    [...setAside.map(({ subject }) => subject), ...gains.map(({ object }) => object)]
      .filter(({ termType }) => termType === 'NamedNode')
      .map(({ value }) => value),
  );
}

/** The files that say something of an address, by the address. */
type FilesByAddress = ReadonlyMap<string, ReadonlyMap<string, PlanOrigin>>;

/** Tell each file of an address that another file has too, in the words that the loader has for the id of two plans. */
export const toldTwice = (shared: FilesByAddress): readonly FileFault[] =>
  [...shared].flatMap(([address, files]) => {
    const id = address.startsWith(PLAN_BASE) ? address.slice(PLAN_BASE.length) : address;
    return [...files].flatMap(([file, origin]): readonly FileFault[] => {
      const others = [...files.keys()].filter((other) => other !== file);
      const message = `The id ${id} is taken by ${others.join(' and ')} as well.`;
      return others.length === 0 ? [] : [{ name: 'duplicate-id', key: id, message, ...origin }];
    });
  });

/** The files that say something of each address, by the address, where one of them has it for what no page has. */
function filesOfEntries(
  plans: readonly PlanWithEntries[],
  origins: ReadonlyMap<string, PlanOrigin>,
): FilesByAddress {
  const files = new Map<string, Map<string, PlanOrigin>>();
  for (const plan of plans) {
    const origin = { repository: plan.repository, path: plan.path };
    for (const address of addressesIn(plan)) {
      const holder = origins.get(address);
      const there =
        files.get(address) ?? new Map(holder === undefined ? [] : [[fileOf(holder), holder]]);
      files.set(address, there.set(fileOf(origin), origin));
    }
  }
  return files;
}

/**
 * Refuse each address of an entry, a wait, what does not wait, the order of a list or a gain that another file has
 * too, for one of its own, for a plan or a part of one, or for a gain whose address is made. All that is said of an address meets in
 * the graph, so the two would be read as one thing. Each file has its fault.
 *
 * @param loaded - what the pages say, with the file of every plan and of every part of one
 */
export const entriesTwice = (
  plans: readonly PlanWithEntries[],
  loaded: Pick<FrontMatterGraph, 'quads' | 'origins'>,
): readonly FileFault[] => {
  const holders = new Map([...madeOrigins(plans, loaded), ...loaded.origins]);
  return toldTwice(filesOfEntries(plans, holders));
};
