/**
 * What the plans of main say, read as far as it goes: a plan there may have an older form than
 * today's, and one that cannot be read is named, and left out of what is compared.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import type {
  FileFault,
  FrontMatterGraph,
  FrontMatterOptions,
  PlanText,
} from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import type { Untold } from './find-plans.js';
import { loadPlans } from './load-plans.js';
import { ANOTHER_COMMIT } from './main-commit.js';
import type { Past } from './main-files.js';
import { planIn, type Checkout } from './read-roots.js';
import type { Unread } from './unread.js';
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
  /** The statements by which the plan of each file had the gains of that file, in their order. */
  readonly gains: ReadonlyMap<string, readonly Quad[]>;
  /** Each file that is a plan and cannot be read as one. */
  readonly unread: readonly Unread[];
}

/** Say that a file has a field of a plan, and no type that is known. */
export function noKnownType({ field, types }: Untold): string {
  const typed =
    types.length === 0 ? 'no known `type`' : `the type "${types.join('", "')}", which is not known`;
  return `it has \`${field}\`, which only a plan has, and ${typed}.`;
}

/** Say that a file on main cannot be read, and what is wrong with it. */
export const unreadable = ({ commit }: Past, path: string, why: string): Unread => ({
  path,
  error: {
    name: 'unreadable-on-main',
    message: `Main at ${commit} has it so that it cannot be read, and today's plan cannot be compared with it: ${why} ${ANOTHER_COMMIT}`,
  },
});

/** The plans of main that can be read, and the others. */
interface LoadedThen {
  readonly graph: FrontMatterGraph;
  readonly unread: readonly Unread[];
}

/** Load the plans of main, and then without each that cannot be read, until all that are left can be. */
async function loadThen(
  files: readonly PlanText[],
  forms: FrontMatterOptions,
  toUnread: (fault: FileFault) => Unread,
): Promise<Result<LoadedThen, CouldNotRunError>> {
  const loaded = await loadPlans(files, { ...forms, asFarAsItGoes: true });
  if (loaded.ok) {
    return ok({ graph: loaded.value, unread: [] });
  }
  const faults: FileFault[] = [];
  for (const error of loaded.error) {
    if (!('path' in error)) {
      return err(error);
    }
    faults.push(error);
  }
  const out = new Set(faults.map(({ path }) => path));
  const rest = await loadThen(
    files.filter(({ path }) => !out.has(path)),
    forms,
    toUnread,
  );
  return rest.ok
    ? ok({ ...rest.value, unread: [...faults.map(toUnread), ...rest.value.unread] })
    : rest;
}

/** Read what the plans of main say, as far as it goes, and name with the rest a type that is not known. */
export async function graphThen(
  past: Past,
  today: { readonly repository: string; readonly checkout: Checkout },
  then: PlansThen,
  forms: FrontMatterOptions,
): Promise<Result<LoadedThen, CouldNotRunError>> {
  const { repository, checkout } = today;
  const files = [...then.texts].map(([path, text]) => planIn(repository, checkout, { path, text }));
  const loaded = await loadThen(files, forms, ({ path, message }) => {
    const type = then.untold.get(path);
    return unreadable(past, path, type === undefined ? message : `${type} ${message}`);
  });
  if (!loaded.ok) {
    return loaded;
  }
  const { graph } = loaded.value;
  const unread = [...then.unread, ...loaded.value.unread];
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
  const gains = [...then.gains].flatMap(([path, inFile]) => (out.has(path) ? [] : inFile));
  return ok({
    graph: { ...graph, quads: [...said, ...gains], leftOut: [...leftOut, ...noType] },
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
