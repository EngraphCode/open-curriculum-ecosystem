/**
 * The cases as their folders hold them, and the base set that they are laid over.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, mapErr, ok, type Result } from '@oaknational/result';

import { readFolder, readOne, type PlanFileSystem, type ReadError } from './file-system.js';
import { ONTOLOGY_FOLDER } from './read-ontology.js';
import { readRepositories, type PlanSet } from './read-roots.js';

/** Where the cases of the rules are, from the repository's root. */
export const CASES_FOLDER = `${ONTOLOGY_FOLDER}/cases/rules`;

/** Where the plans are that every case is laid over, from the repository's root. */
export const BASE_FOLDER = `${ONTOLOGY_FOLDER}/cases/base`;

/** The file that says what a case breaks. */
const EXPECTATION = 'case.json';

/** What macOS writes into a folder that somebody opens. Nothing else is passed over in a case. */
const LEFT_BY_MACOS = '.DS_Store';

/** One case: its own plans, and the text of its `case.json`. */
export interface CaseFiles extends PlanSet {
  readonly name: string;
  readonly expectation: string;
}

/** Say in whose folder an error is. */
function within<T>(whose: string, read: Result<T, ReadError>): Result<T, ReadError> {
  return mapErr(read, (error) => ({ ...error, message: `${whose}: ${error.message}` }));
}

/** Read the base set of the repository at `cwd`. */
export async function readBase(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<PlanSet, ReadError>> {
  return within('The base set', await readRepositories(path.join(cwd, BASE_FOLDER), fileSystem));
}

/** Refuse what is no part of a case, which would otherwise be passed over without a word. */
async function judgeCaseFolder(
  folder: string,
  fileSystem: PlanFileSystem,
): Promise<Result<undefined, ReadError>> {
  const entries = await readFolder(fileSystem, folder);
  if (!entries.ok) {
    return entries;
  }
  const stray = entries.value.find(
    ({ name, isDirectory }) => !isDirectory && name !== EXPECTATION && name !== LEFT_BY_MACOS,
  );
  if (stray === undefined) {
    return ok(undefined);
  }
  const why =
    stray.name === 'extra.ttl'
      ? 'is not built yet, so no case may hold one'
      : `is no part of a case, which is a ${EXPECTATION} and a folder for each repository`;
  return err({ name: 'stray-file', message: `${stray.name} ${why}.` });
}

async function readCase(
  folder: string,
  fileSystem: PlanFileSystem,
): Promise<Result<CaseFiles, ReadError>> {
  const judged = await judgeCaseFolder(folder, fileSystem);
  if (!judged.ok) {
    return judged;
  }
  const expectation = await readOne(fileSystem, folder, EXPECTATION);
  if (!expectation.ok) {
    return expectation;
  }
  const own = await readRepositories(folder, fileSystem);
  return own.ok
    ? ok({ name: path.basename(folder), expectation: expectation.value.text, ...own.value })
    : own;
}

/** A name has no `/`. Anything else is a path, from the repository's root or a whole one. */
function toFolder(asked: string, cwd: string): string {
  return asked.includes('/') ? path.resolve(cwd, asked) : path.join(cwd, CASES_FOLDER, asked);
}

async function findCases(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<readonly string[], ReadError>> {
  const folder = path.join(cwd, CASES_FOLDER);
  const entries = await readFolder(fileSystem, folder);
  return entries.ok
    ? ok(
        entries.value
          .filter(({ isDirectory }) => isDirectory)
          .map(({ name }) => path.join(folder, name)),
      )
    : entries;
}

/**
 * Read cases, each folder in one being a repository.
 *
 * @param asked - The name of each case wanted, or the path of its folder,
 *   anywhere, in place of every case of the repository at `cwd`.
 */
export async function readCases(
  cwd: string,
  fileSystem: PlanFileSystem,
  asked?: readonly string[],
): Promise<Result<readonly CaseFiles[], ReadError>> {
  const folders =
    asked === undefined
      ? await findCases(cwd, fileSystem)
      : ok(asked.map((name) => toFolder(name, cwd)));
  if (!folders.ok) {
    return folders;
  }
  const cases: CaseFiles[] = [];
  for (const folder of folders.value) {
    const name = path.basename(folder);
    const read = within(`The case "${name}"`, await readCase(folder, fileSystem));
    if (!read.ok) {
      return read;
    }
    cases.push(read.value);
  }
  return ok(cases);
}
