/**
 * What the files of a run that have a fault say all the same. The rules are given it, so that no other
 * plan is told an error for want of what stands in such a file.
 *
 * @packageDocumentation
 */

import type {
  FileFault,
  FrontMatterError,
  FrontMatterGraph,
  FrontMatterOptions,
  PlanOrigin,
} from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import { entriesTwice, toldTwice, type PlanWithEntries } from './entry-facts.js';
import { idsGivenIn, idsOfFile } from './find-plans.js';
import { loadAsFar } from './load-as-far.js';
import { fileOf } from './places.js';
import { PLAN_BASE } from './vocabulary.js';

/** The plans and the records of a run that can be read whole, and what they say. */
interface ReadWhole {
  readonly plans: readonly PlanWithEntries[];
  readonly pages: FrontMatterGraph;
  /**
   * Those of the files with a fault that are known from the start to be no plan as they stand, by the name of each.
   * An id that one shares with a plan read whole is not told: it alone stays out. Only the id of an entry, a gain or
   * the like of that plan is told, and then both stay out.
   */
  readonly noPlans: ReadonlySet<string>;
}

/** The same with what is read of the files that have a fault, and which of these were read. */
interface WithInPart {
  readonly pages: FrontMatterGraph;
  readonly inPart: readonly PlanWithEntries[];
}

/** What both say, as one. An address that both have is said to be in the file that is read whole. */
const joined = (whole: FrontMatterGraph, part: FrontMatterGraph): FrontMatterGraph => ({
  quads: [...whole.quads, ...part.quads],
  origins: new Map([...part.origins, ...whole.origins]),
  pages: new Map([...part.pages, ...whole.pages]),
  typed: [...whole.typed, ...part.typed],
  leftOut: [...whole.leftOut, ...part.leftOut],
});

/**
 * The addresses that a file with a fault has in common with files that are read whole, each with that file. Of a
 * file that has the id of the plan itself only that is given, as the loader does: it is a copy, so its parts have
 * the same ids as well. Of a file of which nothing can be read only the id of its plan is known here.
 */
function sharedWithWhole(
  file: PlanWithEntries,
  part: FrontMatterGraph,
  whole: FrontMatterGraph,
): readonly (readonly [string, PlanOrigin])[] {
  const own = idsGivenIn(file.text).map((id) => `${PLAN_BASE}${id}`);
  const ofParts = [...part.origins]
    .filter(([address, origin]) => address.startsWith(PLAN_BASE) && fileOf(origin) === fileOf(file))
    .map(([address]) => address);
  const shared = [...new Set([...own, ...ofParts])].flatMap((address) => {
    const holder = whole.origins.get(address);
    return holder === undefined ? [] : [[address, holder] as const];
  });
  const isOwn = ([address]: readonly [string, PlanOrigin]): boolean => own.includes(address);
  const copies = new Set(shared.filter(isOwn).map(([, holder]) => fileOf(holder)));
  return shared.filter((one) => isOwn(one) || !copies.has(fileOf(one[1])));
}

/** Tell each id that a file with a fault shares with one that is read whole, as a fault of both. */
function idsTwice(
  withFault: readonly PlanWithEntries[],
  part: FrontMatterGraph,
  whole: FrontMatterGraph,
): readonly FileFault[] {
  const files = new Map<string, Map<string, PlanOrigin>>();
  for (const file of withFault) {
    const { repository, path } = file;
    for (const [address, holder] of sharedWithWhole(file, part, whole)) {
      const there = files.get(address) ?? new Map([[fileOf(holder), holder]]);
      files.set(address, there.set(fileOf(file), { repository, path }));
    }
  }
  return toldTwice(files);
}

/** Of what is told of entries that two files have, all that is told of an entry of a file that is read whole. */
function withOneWhole(
  twice: readonly FileFault[],
  { origins }: FrontMatterGraph,
): readonly FileFault[] {
  const whole = new Set([...origins.values()].map(fileOf));
  const keys = new Set(twice.filter((fault) => whole.has(fileOf(fault))).map(({ key }) => key));
  return twice.filter(({ key }) => keys.has(key));
}

/**
 * Read files that have a fault as far as they go, beside those that can be read whole. One of which nothing
 * can be read stays out.
 *
 * An id that a file with a fault shares with one that is read whole is a fault of both, since it cannot be
 * told which of the two is right. Where the first is known from the start to be no plan, it alone stays out. Two
 * files with a fault that share one both stay out. Of a file of which nothing can be read only the id of its plan
 * is compared with the others, and not those of its parts.
 */
export async function readInPart(
  withFault: readonly PlanWithEntries[],
  whole: ReadWhole,
  forms: FrontMatterOptions,
): Promise<Result<WithInPart, readonly FrontMatterError[]>> {
  const loaded = await loadAsFar(withFault, forms);
  if (!loaded.ok) {
    return err([loaded.error]);
  }
  const { graph, faults } = loaded.value;
  const { plans, pages, noPlans } = whole;
  const ids = idsTwice(
    withFault.filter((file) => !noPlans.has(fileOf(file))),
    graph,
    pages,
  );
  if (ids.length > 0) {
    return err(ids);
  }
  const unreadable = new Set(faults.map(fileOf));
  const inPart = withFault.filter((file) => !unreadable.has(fileOf(file)));
  const given = withFault
    .filter((file) => unreadable.has(fileOf(file)))
    .flatMap((file) => idsOfFile(file).map((id) => `${PLAN_BASE}${id}`));
  const held = new Set([...pages.origins.keys(), ...given]);
  const all = joined(pages, graph);
  const entries = entriesTwice([...plans, ...inPart], all);
  const withWhole = withOneWhole(entries, pages);
  if (withWhole.length > 0) {
    return err(withWhole);
  }
  const twice = new Set(
    [
      ...[...graph.origins].filter(([address]) => held.has(address)).map(([, origin]) => origin),
      ...entries,
    ].map(fileOf),
  );
  return inPart.some((file) => twice.has(fileOf(file)))
    ? readInPart(
        withFault.filter((file) => !twice.has(fileOf(file))),
        whole,
        forms,
      )
    : ok({ pages: all, inPart });
}
