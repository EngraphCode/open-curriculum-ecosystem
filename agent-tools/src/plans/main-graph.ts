/**
 * What the plans of main say, read as far as it goes: a plan there may have an older form than
 * today's, and one that cannot be read is named, and left out of what is compared.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import type { FrontMatterGraph, FrontMatterOptions } from '@oaknational/graph-ingest/front-matter';
import { ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import type { GraphThen } from './entry-facts.js';
import type { WithEntries } from './file-system.js';
import type { Untold } from './find-plans.js';
import { loadAsFar } from './load-as-far.js';
import type { UnreadThen } from './main-unread.js';
import { planIn, type Checkout } from './read-roots.js';
import { PLAN, RDF_TYPE } from './vocabulary.js';

/** What there is where main has nothing. */
export const NOTHING: FrontMatterGraph = {
  quads: [],
  origins: new Map(),
  pages: new Map(),
  typed: [],
  leftOut: [],
};

/** What main had, by the path of each file from the top. */
export interface PlansThen {
  readonly texts: ReadonlyMap<string, string>;
  /** Those that have a field of a plan, and no type that is known today, in words. */
  readonly untold: ReadonlyMap<string, string>;
  /** What each file said beside its page, the statements by which its plan had its gains among it. */
  readonly beside: ReadonlyMap<string, Required<WithEntries>>;
  /** Each file that is a plan and cannot be read as one. */
  readonly unread: readonly UnreadThen[];
}

/** Say that a file has a field of a plan, and no type that is known. */
export function noKnownType({ field, types }: Untold): string {
  const typed =
    types.length === 0 ? 'no known `type`' : `the type "${types.join('", "')}", which is not known`;
  return `it has \`${field}\`, which only a plan has, and ${typed}.`;
}

/** The plans of main that can be read, and the others. */
interface LoadedThen {
  readonly graph: GraphThen;
  readonly unread: readonly UnreadThen[];
}

/** Read what the plans of main say, as far as it goes, and name with the rest a type that is not known. */
export async function graphThen(
  today: { readonly repository: string; readonly checkout: Checkout },
  then: PlansThen,
  forms: FrontMatterOptions,
): Promise<Result<LoadedThen, CouldNotRunError>> {
  const { repository, checkout } = today;
  const files = [...then.texts].map(([path, text]) => planIn(repository, checkout, { path, text }));
  const loaded = await loadAsFar(files, forms);
  if (!loaded.ok) {
    return loaded;
  }
  const { graph, faults } = loaded.value;
  const notRead = faults.map(({ path, message }) => {
    const type = then.untold.get(path);
    return { path, why: type === undefined ? message : `${type} ${message}` };
  });
  const unread = [...then.unread, ...notRead];
  const out = new Set(unread.map(({ path }) => path));
  const untold = new Map([...then.untold].filter(([path]) => !out.has(path)));
  const noType = [...untold].map(([path, message]) => ({
    name: 'unknown-key' as const,
    key: 'type',
    property: RDF_TYPE,
    repository,
    path,
    message: `Its \`type\`: ${message}`,
  }));
  const leftOut = graph.leftOut.filter(({ path, key }) => key !== 'type' || !untold.has(path));
  // A word that is not known is an address of its own, and would be another type than any of today's.
  const { quads, origins } = graph;
  const isUntold = ({ value }: Quad['subject']): boolean =>
    untold.has(origins.get(value)?.path ?? '');
  const said = quads.filter(
    ({ subject, predicate }) => predicate.value !== RDF_TYPE || !isUntold(subject),
  );
  // No page has these, so they say only which address each gain had.
  const gains = [...then.beside].flatMap(([path, inFile]) => (out.has(path) ? [] : inFile.gains));
  // No rule is given what else stood there, and the version of a plan covers it.
  const beside = new Map(
    [...origins].flatMap(([address, { path }]) => {
      const inFile = then.beside.get(path);
      return inFile === undefined ? [] : [[address, inFile] as const];
    }),
  );
  return ok({
    graph: { ...graph, quads: [...said, ...gains], leftOut: [...leftOut, ...noType], beside },
    unread,
  });
}

/** The id of each plan, by the file that it was read from. */
export const idsIn = (
  { quads, origins }: FrontMatterGraph,
  { base }: FrontMatterOptions,
): ReadonlyMap<string, string> =>
  new Map(
    quads
      .filter(({ predicate }) => predicate.value === `${PLAN}readFrom`)
      .flatMap(({ subject: { value } }): readonly (readonly [string, string])[] => {
        const file = origins.get(value)?.path;
        return file === undefined ? [] : [[file, value.slice(base.length)]];
      }),
  );
