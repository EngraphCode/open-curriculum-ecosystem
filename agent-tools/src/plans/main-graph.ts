/**
 * What the plans of main say, read as far as it goes: a plan there may have an older form than
 * today's, and one that cannot be read is refused.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import {
  loadFrontMatter,
  type FrontMatterError,
  type FrontMatterGraph,
  type FrontMatterOptions,
  type PlanText,
} from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import type { Untold } from './find-plans.js';
import type { Past } from './main-files.js';
import { onOneLine } from './print.js';
import { fromPlans, type Checkout } from './read-roots.js';
import { PLAN, RDF_TYPE } from './vocabulary.js';

export const ANOTHER_COMMIT =
  'To run the change that mends it, give with `--against` the last commit of main that has no such fault.';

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
}

/** Say that a file has a field of a plan, and no type that is known. */
export function noKnownType({ field, types }: Untold): string {
  const typed =
    types.length === 0 ? 'no known `type`' : `the type "${types.join('", "')}", which is not known`;
  return `it has \`${field}\`, which only a plan has, and ${typed}.`;
}

/** Say that a file on main cannot be read, and what is wrong with it. */
const unreadable = (
  { repository }: { readonly repository: string },
  { commit }: Past,
  why: readonly string[],
): Result<never, CouldNotRunError> =>
  err({
    name: 'unreadable-on-main',
    message: onOneLine(
      `${repository}: main at ${commit} has plans that cannot be read, so today's cannot be compared with them: ${why.join(' ')} ${ANOTHER_COMMIT}`,
    ),
  });

function faultInWords(error: FrontMatterError, untold: PlansThen['untold']): string {
  const type = 'path' in error ? untold.get(error.path) : undefined;
  const message = type === undefined ? error.message : `${type} ${error.message}`;
  return 'path' in error ? `${error.path}: ${message}` : message;
}

/** The same, by the path of each file from the folder of plans, as those of today are known. */
const placed = (
  files: ReadonlyMap<string, string>,
  checkout: Checkout,
): ReadonlyMap<string, string> =>
  new Map([...files].map(([file, held]) => [fromPlans(checkout, file), held]));

/** Read what the plans of main say, as far as it goes, and name with the rest a type that is not known. */
export async function graphThen(
  past: Past,
  today: { readonly repository: string; readonly checkout: Checkout },
  then: PlansThen,
  forms: FrontMatterOptions,
): Promise<Result<FrontMatterGraph, CouldNotRunError>> {
  const { repository, checkout } = today;
  const texts = placed(then.texts, checkout);
  const untold = placed(then.untold, checkout);
  const files = [...texts].map(([path, text]): PlanText => ({ repository, path, text }));
  const loaded = await loadFrontMatter(files, { ...forms, asFarAsItGoes: true });
  if (!loaded.ok) {
    return unreadable(
      today,
      past,
      loaded.error.map((error) => faultInWords(error, untold)),
    );
  }
  const noType = [...untold].map(([path, message]) => ({
    name: 'unknown-key' as const,
    key: 'type',
    property: RDF_TYPE,
    repository,
    path,
    message: `Its \`type\`: ${message}`,
  }));
  const leftOut = loaded.value.leftOut.filter(
    ({ path, key }) => key !== 'type' || !untold.has(path),
  );
  // A word that is not known is an address of its own, and would be another type than any of today's.
  const { quads, origins } = loaded.value;
  const isUntold = ({ value }: Quad['subject']): boolean =>
    untold.has(origins.get(value)?.path ?? '');
  return ok({
    ...loaded.value,
    quads: quads.filter(
      ({ subject, predicate }) => predicate.value !== RDF_TYPE || !isUntold(subject),
    ),
    leftOut: [...leftOut, ...noType],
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
