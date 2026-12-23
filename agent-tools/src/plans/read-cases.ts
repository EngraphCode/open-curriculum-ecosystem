/**
 * The base set, and the cases that are laid over it.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { collect, map, mapErr, ok, type Result } from '@oaknational/result';

import { readFolder, type PlanFileSystem, type ReadError } from './file-system.js';
import { judgeFiles, readCase, type CaseFiles, type CaseFolder } from './read-case.js';
import { ONTOLOGY_FOLDER } from './read-ontology.js';
import { readRepositories, type PlanSet } from './read-roots.js';

/** Where everything is that a run of the cases reads beside the ontology. */
export const ALL_CASES_FOLDER = `${ONTOLOGY_FOLDER}/cases`;

/** Each folder that may stand there, by its name. */
export const CASE_FOLDERS = {
  base: 'base',
  lists: 'lists',
  parts: 'parts',
  prints: 'prints',
  rules: 'rules',
} as const;

/** Where the cases of the rules are, from the repository's root. */
export const CASES_FOLDER = `${ALL_CASES_FOLDER}/${CASE_FOLDERS.rules}`;

/** Where the cases of a print are, from the repository's root. */
const PRINTS_FOLDER = `${ALL_CASES_FOLDER}/${CASE_FOLDERS.prints}`;

/** Where the plans are that every case is laid over, from the repository's root. */
export const BASE_FOLDER = `${ALL_CASES_FOLDER}/${CASE_FOLDERS.base}`;

/** The themes of the base set, which a run of cases reads in place of the ontology's. */
export const BASE_THEMES = `${BASE_FOLDER}/themes.ttl`;

/** Read the base set of the repository at `cwd`. */
export async function readBase(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<PlanSet, ReadError>> {
  const folder = path.join(cwd, BASE_FOLDER);
  const entries = await readFolder(fileSystem, folder);
  const why = 'has no place there: the base set is a folder for each repository, and a themes.ttl.';
  const judged = entries.ok
    ? judgeFiles(entries.value, [path.basename(BASE_THEMES)], why)
    : entries;
  const read = judged.ok ? await readRepositories(folder, fileSystem) : judged;
  return mapErr(read, (error) => ({ ...error, message: `The base set: ${error.message}` }));
}

/** A name has no `/`. Anything else is a path, from the repository's root or a whole one. */
function toFolder(asked: string, cwd: string): CaseFolder {
  return asked.includes('/')
    ? { folder: path.resolve(cwd, asked), mayHoldPrints: true }
    : { folder: path.join(cwd, CASES_FOLDER, asked), mayHoldPrints: false };
}

/** Find the folder of each case in a folder of cases, which holds nothing else. */
async function findIn(
  folder: string,
  mayHoldPrints: boolean,
  fileSystem: PlanFileSystem,
): Promise<Result<readonly CaseFolder[], ReadError>> {
  const entries = await readFolder(fileSystem, folder);
  if (!entries.ok) {
    return entries;
  }
  const why = `has no place in ${folder}, where each case is a folder.`;
  return map(judgeFiles(entries.value, [], why), () =>
    entries.value
      .filter(({ isDirectory }) => isDirectory)
      .map(({ name }) => ({ folder: path.join(folder, name), mayHoldPrints })),
  );
}

/** Find every case of the rules, and of a print where there is any. */
async function findCases(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<readonly CaseFolder[], ReadError>> {
  const ofRules = await findIn(path.join(cwd, CASES_FOLDER), false, fileSystem);
  const ofPrints = await findIn(path.join(cwd, PRINTS_FOLDER), true, fileSystem);
  return !ofPrints.ok && ofPrints.error.name === 'missing-file'
    ? ofRules
    : map(collect([ofRules, ofPrints]), (found) => found.flat());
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
    const read = await readCase(folder, fileSystem);
    if (!read.ok) {
      return read;
    }
    cases.push(read.value);
  }
  return ok(cases);
}
