/**
 * The plans under one root or several, each with the name of its repository.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import type { PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import { readFolder, readTree, type PlanFileSystem, type ReadError } from './file-system.js';

/** A repository's name, and the folder that holds its plans. */
export interface Root {
  readonly repository: string;
  readonly folder: string;
}

/** Plans, and the name of every repository read, one that holds no plan among them. */
export interface PlanSet {
  readonly repositories: readonly string[];
  readonly plans: readonly PlanText[];
}

/** Letters, digits, hyphens, dots and underscores, starting with a letter or a digit. */
const REPOSITORY_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/u;

function badName(message: string): Result<never, ReadError> {
  return err({ name: 'bad-root-name', message });
}

/** Refuse names that cannot end a repository's address, and a name given twice. */
export function judgeNames(repositories: readonly string[]): Result<undefined, ReadError> {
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

const isPlan = (name: string): boolean =>
  name.toLowerCase().endsWith('.md') && name !== 'README.md';

async function readRoot(
  { repository, folder }: Root,
  fileSystem: PlanFileSystem,
): Promise<Result<readonly PlanText[], ReadError>> {
  const there = await readFolder(fileSystem, folder);
  if (!there.ok) {
    const { error } = there;
    return error.name === 'missing-file'
      ? err({
          ...error,
          name: 'missing-root',
          message: `The root "${repository}": ${error.message}`,
        })
      : there;
  }
  const files = await readTree(fileSystem, folder, isPlan);
  return files.ok ? ok(files.value.map((file) => ({ repository, ...file }))) : files;
}

/**
 * Read every plan under each root: each file, at any depth, whose name ends in
 * `.md` in any capitals, but a `README.md`.
 *
 * The names of the roots are judged before anything is read. The first root or
 * file that cannot be read ends the reading, since a part of the plans would be
 * judged as if it were all of them.
 */
export async function readRoots(
  roots: readonly Root[],
  fileSystem: PlanFileSystem,
): Promise<Result<PlanSet, ReadError>> {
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

/** Read each folder in a folder as the root of a repository of that name. */
export async function readRepositories(
  folder: string,
  fileSystem: PlanFileSystem,
): Promise<Result<PlanSet, ReadError>> {
  const entries = await readFolder(fileSystem, folder);
  if (!entries.ok) {
    return entries;
  }
  const roots = entries.value
    .filter(({ isDirectory }) => isDirectory)
    .map(({ name }) => ({ repository: name, folder: path.join(folder, name) }));
  return readRoots(roots, fileSystem);
}
