/**
 * Finds each committed env example and the real files beside it, and reports how they differ.
 */
import { posix } from 'node:path';

import { compareEnvFiles, unreadLines, type Report } from './compare-env-files.js';
import { parseEnvFile } from './parse-env-file.js';

const REAL_FILES = ['.env', '.env.local'] as const;
const EXAMPLE_FILE = '.env.example';
const LINK_MODE = '120000';
/** A variable read from an `env` object, in quotes, or before `=` or `:`. */
const NAMED_VARIABLE =
  /\benv\.([A-Z][A-Z0-9_]+)\b|["'`]([A-Z][A-Z0-9_]+)["'`]|\b([A-Z][A-Z0-9_]+)\s?[=:]/g;

/** What the report reads of a checkout; every path is relative to its root. */
export interface Checkout {
  /** The files of `HEAD`, as `git ls-tree -r -z` lists them. */
  readonly tree: string;
  /** The code and docs of `HEAD`, as one text. */
  readonly sources: string;
  /** The text of a file at `HEAD`. */
  committed(path: string): string;
  /** The text of a file on disk, or undefined when there is none; throws when it cannot be read. */
  real(path: string): string | undefined;
}

/** The names that `sources` names as a variable. */
function namedVariables(sources: string): readonly string[] {
  return [...sources.matchAll(NAMED_VARIABLE)].flatMap(
    ([, read, quoted, assigned]) => read ?? quoted ?? assigned ?? [],
  );
}

/** The path and mode of each file in a `git ls-tree -r -z` listing. */
function filesOf(tree: string): ReadonlyMap<string, string> {
  return new Map(
    tree.split('\0').map((entry) => {
      const [about = '', path = ''] = entry.split('\t');
      return [path, about.split(' ')[0] ?? ''];
    }),
  );
}

/** The report on one real file, or nothing when there is none. */
function reportReal(
  checkout: Checkout,
  path: string,
  example: string | undefined,
  known: ReadonlySet<string>,
): Report | undefined {
  let real: string | undefined;
  try {
    real = checkout.real(path);
  } catch {
    // The error's own text holds the absolute path, so it is not shown.
    return { lines: [`${path}: could not be read`], complete: false };
  }
  if (real === undefined) {
    return undefined;
  }
  const title =
    example === undefined
      ? `${path}: no example beside it`
      : `${path} against ${posix.join(posix.dirname(path), EXAMPLE_FILE)}`;
  const { lines, complete } = compareEnvFiles({ example: example ?? '', real }, known);
  return { lines: [title, ...lines], complete };
}

/** The report on an example that has no real file beside it. */
function reportAlone(path: string, example: string): Report {
  const unread = unreadLines('example', parseEnvFile(example));
  return {
    lines: [`${path}: no real file beside it`, ...unread],
    complete: unread.length === 0,
  };
}

/**
 * The report for every folder that is a workspace or holds an example.
 *
 * @param checkout - The checkout to read
 */
export function reportEnvExamples(checkout: Checkout): Report {
  const files = filesOf(checkout.tree);
  const examples = new Map(
    [...files]
      .filter(([path, mode]) => posix.basename(path) === EXAMPLE_FILE && mode !== LINK_MODE)
      .map(([path]) => [path, checkout.committed(path)]),
  );
  const known = new Set([
    ...namedVariables(checkout.sources),
    ...[...examples.values()].flatMap((text) => parseEnvFile(text).names.map(({ name }) => name)),
  ]);
  const folders = new Set(
    [...files.keys()]
      .filter((path) => ['package.json', EXAMPLE_FILE].includes(posix.basename(path)))
      .map((path) => posix.dirname(path)),
  );
  const reports = [...folders].flatMap((folder): readonly Report[] => {
    const path = posix.join(folder, EXAMPLE_FILE);
    if (files.get(path) === LINK_MODE) {
      return [{ lines: [`${path}: a link, so it was not read`], complete: false }];
    }
    const example = examples.get(path);
    const reals = REAL_FILES.flatMap(
      (file) => reportReal(checkout, posix.join(folder, file), example, known) ?? [],
    );
    return reals.length === 0 && example !== undefined ? [reportAlone(path, example)] : reals;
  });
  return {
    lines: reports.flatMap(({ lines }) => lines),
    complete: reports.every(({ complete }) => complete),
  };
}
