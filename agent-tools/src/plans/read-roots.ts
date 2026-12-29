/**
 * The plans under one root or several, each with the name of its repository.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { FrontMatterGraph, PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import { errorCodeOf } from '../core/error-code.js';
import {
  LEFT_BY_MACOS,
  readFolder,
  readTree,
  type PlanFileSystem,
  type ReadError,
  type TextFile,
} from './file-system.js';

/** Where a folder of plans is in the checkout that holds it. */
export interface Checkout {
  /** The top folder. */
  readonly top: string;
  /** The folder of plans, from the top, ended by `/`. */
  readonly plansFolder: string;
}

/**
 * A plan of a checkout, today or on main. A person is told its path from the top of the checkout. The
 * rules, which hold the form of the paths of each level, are told the path from the folder of plans.
 */
export const planIn = (
  repository: string,
  { plansFolder }: Checkout,
  { path, text }: TextFile,
): PlanText => ({ repository, path, pathInGraph: posix.relative(plansFolder, path), text });

/** A repository's name, and the folder that holds its plans. */
export interface Root {
  readonly repository: string;
  readonly folder: string;
  /** Given for a repository that may have no folder of plans yet, and whose other files are read all the same. */
  readonly inCheckout?: Checkout;
}

/** Plans and decision records, and the name of every repository read, one that holds no plan among them. */
export interface PlanSet {
  readonly repositories: readonly string[];
  readonly plans: readonly PlanText[];
  readonly records: readonly PlanText[];
  /** The repositories whose register of requests was read. None where nothing is said of it. */
  readonly registers?: readonly string[];
  /** The repositories that stand at main itself, so that what main held is what stood before its last merge. None where nothing is said of it. */
  readonly atMain?: readonly string[];
  /** What the plans of main say, for each repository. */
  readonly main: readonly FrontMatterGraph[];
}

/** Letters, digits, hyphens, dots and underscores, starting with a letter or a digit. */
export const REPOSITORY_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/u;

function badName(message: string): Result<never, ReadError> {
  return err({ name: 'bad-root-name', message });
}

/** Refuse names that cannot end a repository's address, and a name given twice. */
function judgeNames(repositories: readonly string[]): Result<undefined, ReadError> {
  const seen = new Set<string>();
  for (const name of repositories) {
    if (!REPOSITORY_NAME.test(name)) {
      return badName(
        `"${name}" cannot name a repository. Use letters, digits, hyphens, dots and underscores, starting with a letter or a digit.`,
      );
    }
    if (seen.has(name)) {
      return badName(`"${name}" names two roots. Give each root a name of its own.`);
    }
    seen.add(name);
  }
  return ok(undefined);
}

/** What a root may hold beside its plans: words about them, the lists of the repository, and what macOS writes into a folder. */
const PASSED_OVER: ReadonlySet<string> = new Set(['README.md', 'repositories.json', LEFT_BY_MACOS]);

/** Whether a file of this name in a folder of plans is one. */
export const isPlanFile = (name: string): boolean =>
  name.toLowerCase().endsWith('.md') && !PASSED_OVER.has(name);

/** Why something in a root is refused, when it is no plan and is not passed over. */
const whyNoPlan = (name: string): string | undefined =>
  PASSED_OVER.has(name)
    ? undefined
    : 'is no plan, which is a file whose name ends in .md. Rename it if it is a plan, or move it out of the root.';

/** Say of a root that is no folder whose it is, and what to give in its place. */
function asRootError(repository: string, error: ReadError): ReadError {
  const code = error.cause === undefined ? undefined : errorCodeOf(error.cause);
  return code === 'ENOENT' || code === 'ENOTDIR'
    ? {
        ...error,
        name: 'missing-root',
        message: `The root "${repository}": ${error.message} Give the folder that holds its plans.`,
      }
    : error;
}

async function readRoot(
  { repository, folder, inCheckout }: Root,
  fileSystem: PlanFileSystem,
): Promise<Result<readonly PlanText[], ReadError>> {
  const there = await readFolder(fileSystem, folder);
  if (!there.ok && there.error.name === 'missing-file' && inCheckout !== undefined) {
    return ok([]);
  }
  if (!there.ok) {
    return err(asRootError(repository, there.error));
  }
  const files = await readTree(fileSystem, folder, isPlanFile, whyNoPlan);
  return files.ok ? ok(files.value.map((file) => ({ repository, ...file }))) : files;
}

/**
 * Read every plan under each root: each file, at any depth, whose name ends in
 * `.md` in any capitals, but a `README.md`, which is found with the plans that lie
 * elsewhere where it is one. A `.DS_Store` is passed over, and anything else is
 * refused, since it may be a plan saved under another ending.
 *
 * The names of the roots are judged before anything is read. The first root or
 * file that cannot be read ends the reading, since a part of the plans would be
 * judged as if it were all of them.
 */
export async function readRoots(
  roots: readonly Root[],
  fileSystem: PlanFileSystem,
): Promise<Result<Pick<PlanSet, 'plans' | 'repositories'>, ReadError>> {
  const repositories = roots.map(({ repository }) => repository);
  const names = judgeNames(repositories);
  if (!names.ok) {
    return names;
  }
  const plans: PlanText[] = [];
  for (const root of roots) {
    const read = await readRoot(root, fileSystem);
    if (!read.ok) {
      return read;
    }
    plans.push(...read.value);
  }
  return ok({ repositories, plans });
}
