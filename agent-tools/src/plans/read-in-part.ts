/**
 * What the files of a run that have a fault say all the same. The rules are given it, so that no other
 * plan is told an error for want of what stands in such a file.
 *
 * @packageDocumentation
 */

import type {
  FrontMatterError,
  FrontMatterGraph,
  FrontMatterOptions,
} from '@oaknational/graph-ingest/front-matter';
import { ok, type Result } from '@oaknational/result';

import { entriesTwice, type PlanWithEntries } from './entry-facts.js';
import { idsOfFile } from './find-plans.js';
import { loadAsFar } from './load-as-far.js';
import { fileOf } from './places.js';
import { PLAN_BASE } from './vocabulary.js';

/** The plans and the records of a run that can be read whole, and what they say. */
interface ReadWhole {
  readonly plans: readonly PlanWithEntries[];
  readonly pages: FrontMatterGraph;
}

/** The same with what is read of the files that have a fault, and which of these were read. */
interface WithInPart {
  readonly pages: FrontMatterGraph;
  readonly inPart: readonly PlanWithEntries[];
}

/** What both say, as one. They have no address in common. */
const joined = (whole: FrontMatterGraph, part: FrontMatterGraph): FrontMatterGraph => ({
  quads: [...whole.quads, ...part.quads],
  origins: new Map([...part.origins, ...whole.origins]),
  pages: new Map([...part.pages, ...whole.pages]),
  typed: [...whole.typed, ...part.typed],
  leftOut: [...whole.leftOut, ...part.leftOut],
});

/**
 * Read files that have a fault as far as they go, beside those that can be read whole. One of which nothing
 * can be read stays out. So does one with an address that another file gives too, whether or not that one can be
 * read, since it cannot be told which of the two is right.
 */
export async function readInPart(
  withFault: readonly PlanWithEntries[],
  { plans, pages }: ReadWhole,
  forms: FrontMatterOptions,
): Promise<Result<WithInPart, FrontMatterError>> {
  const loaded = await loadAsFar(withFault, forms);
  if (!loaded.ok) {
    return loaded;
  }
  const { graph, faults } = loaded.value;
  const unreadable = new Set(faults.map(fileOf));
  const inPart = withFault.filter((file) => !unreadable.has(fileOf(file)));
  const given = withFault
    .filter((file) => unreadable.has(fileOf(file)))
    .flatMap((file) => idsOfFile(file).map((id) => `${PLAN_BASE}${id}`));
  const held = new Set([...pages.origins.keys(), ...given]);
  const all = joined(pages, graph);
  const twice = new Set(
    [
      ...[...graph.origins].filter(([address]) => held.has(address)).map(([, origin]) => origin),
      ...entriesTwice([...plans, ...inPart], all),
    ].map(fileOf),
  );
  return inPart.some((file) => twice.has(fileOf(file)))
    ? readInPart(
        withFault.filter((file) => !twice.has(fileOf(file))),
        { plans, pages },
        forms,
      )
    : ok({ pages: all, inPart });
}
