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
import { isIdAddress } from './uuid-v7.js';
import { PLAN, PLAN_BASE } from './vocabulary.js';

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

/** What the plans of main say, and what the file of each says beside its page, by the address of each thing in it. */
export interface GraphThen extends FrontMatterGraph {
  readonly beside?: ReadonlyMap<string, WithEntries>;
}

/** What the file of each plan says beside its page, by the address of the plan. */
export function besideIn(
  plans: readonly PlanWithEntries[],
  origins: ReadonlyMap<string, PlanOrigin>,
): (address: string) => WithEntries | undefined {
  const byFile = new Map(plans.map((plan) => [fileOf(plan), plan]));
  return (address) => {
    const origin = origins.get(address);
    return origin === undefined ? undefined : byFile.get(fileOf(origin));
  };
}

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

/** What a file calls its entries, its waits, what does not wait, its orders of lists and its gains, each once. */
const namesIn = ({
  setAside = [],
  gains = [],
}: PlanWithEntries): readonly (Quad['subject'] | Quad['object'])[] => [
  ...new Map(
    [...setAside.map(({ subject }) => subject), ...gains.map(({ object }) => object)].map(
      (name) => [name.value, name] as const,
    ),
  ).values(),
];

/** The addresses among these names. */
const addressesIn = (plan: PlanWithEntries): readonly string[] =>
  namesIn(plan)
    .filter(({ termType }) => termType === 'NamedNode')
    .map(({ value }) => value);

/** An address as a file of a plan writes it after its `:`, or the whole of one with another base. */
const shortOf = (address: string): string =>
  address.startsWith(PLAN_BASE) ? address.slice(PLAN_BASE.length) : address;

const NO_ID =
  'This part of a plan has no UUIDv7 in lower case as its id. Write one, as `:<id>`, wherever this file names the part.';
const NO_NAME =
  'This part of a plan has no id, since it stands in `[ ]` or has a name that begins with `_:`. Give it a UUIDv7, and write that, as `:<id>`, wherever this file names the part.';

/** What an entry tells, by the properties that lead to it. */
const TELLS: ReadonlySet<string> = new Set([`${PLAN}tellsWait`, `${PLAN}tellsNoWait`]);

/** Say which part is meant where it has no address, since a file may have several: by its text, by that of its entry, or by what it orders. */
function toldApart(part: string, setAside: readonly Quad[]): string {
  const valueOf = (subject: string | undefined, name: string): string | undefined =>
    setAside.find(
      (one) => one.subject.value === subject && one.predicate.value === `${PLAN}${name}`,
    )?.object.value;
  const text = valueOf(part, 'text');
  if (text !== undefined) {
    return ` It is the one with the text "${text}".`;
  }
  const teller = setAside.find(
    ({ predicate, object }) => object.value === part && TELLS.has(predicate.value),
  );
  const told = valueOf(teller?.subject.value, 'text');
  if (told !== undefined) {
    return ` It is told by the entry with the text "${told}".`;
  }
  const ordered = valueOf(part, 'orderOf');
  return ordered === undefined ? '' : ` It is the order of \`${ordered.replace(PLAN, '')}\`.`;
}

/**
 * Refuse each entry, wait, thing that does not wait, order of a list and gain of a file whose id is no UUIDv7 in
 * lower case, or that has none. Each has its fault, with its file. Where to take an id from is said of every
 * `bad-id`, when it is told.
 */
export const withNoId = (plans: readonly PlanWithEntries[]): readonly FileFault[] =>
  plans.flatMap((plan) => {
    const { repository, path, setAside = [] } = plan;
    return namesIn(plan)
      .filter(({ value }) => !isIdAddress(value))
      .map(({ termType, value }): FileFault => {
        const told =
          termType === 'NamedNode'
            ? { key: shortOf(value), message: NO_ID }
            : { message: `${NO_NAME}${toldApart(value, setAside)}` };
        return { name: 'bad-id', ...told, repository, path };
      });
  });

/** The files that say something of an address, by the address. */
type FilesByAddress = ReadonlyMap<string, ReadonlyMap<string, PlanOrigin>>;

/** Tell each file of an address that another file has too, in the words that the loader has for the id of two plans. */
export const toldTwice = (shared: FilesByAddress): readonly FileFault[] =>
  [...shared].flatMap(([address, files]) => {
    const id = shortOf(address);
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
