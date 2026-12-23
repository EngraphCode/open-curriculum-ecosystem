/**
 * One case as its folder holds it.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { collect, err, map, mapErr, ok, type Result } from '@oaknational/result';

import {
  readFolder,
  readOne,
  type FolderEntry,
  type PlanFileSystem,
  type ReadError,
  type TextFile,
} from './file-system.js';
import { PRINT_FILES } from './prints.js';
import { readRepositories, type PlanSet } from './read-roots.js';

/** The file that says what a case breaks. */
const EXPECTATION = 'case.json';

/** Data that the rules see beside the plans, in Turtle, for a fault that no plan can hold. */
const EXTRA = 'extra.ttl';

/** What macOS writes into a folder that somebody opens. Nothing else is passed over in silence. */
export const LEFT_BY_MACOS = '.DS_Store';

/** One case: its own plans, the text of its `case.json`, and what else it holds. */
export interface CaseFiles extends PlanSet {
  readonly name: string;
  readonly expectation: string;
  /** The text of its `extra.ttl`. */
  readonly extra?: string;
  /** What has to be printed of it, a file for each section. */
  readonly prints?: readonly TextFile[];
}

/** The folder of a case, and whether it may hold expected prints. */
export interface CaseFolder {
  readonly folder: string;
  readonly mayHoldPrints: boolean;
}

/** Say in which case an error is. */
function within<T>(name: string, read: Result<T, ReadError>): Result<T, ReadError> {
  return mapErr(read, (error) => ({
    ...error,
    message: `The case "${name}": ${error.message}`,
  }));
}

/**
 * Refuse a file that has no place in a folder, which would otherwise be passed
 * over without a word.
 */
export function judgeFiles(
  entries: readonly FolderEntry[],
  known: readonly string[],
  why: string,
): Result<undefined, ReadError> {
  const stray = entries.find(
    ({ name, isDirectory }) => !isDirectory && !known.includes(name) && name !== LEFT_BY_MACOS,
  );
  return stray === undefined
    ? ok(undefined)
    : err({ name: 'stray-file', message: `${stray.name} ${why}` });
}

/** The files beside the plans, once the folder is known to hold nothing else. */
async function readBeside(
  { folder, mayHoldPrints }: CaseFolder,
  fileSystem: PlanFileSystem,
): Promise<Result<readonly TextFile[], ReadError>> {
  const entries = await readFolder(fileSystem, folder);
  if (!entries.ok) {
    return entries;
  }
  const others = [EXTRA, ...(mayHoldPrints ? PRINT_FILES : [])];
  const why = `is no part of a case here, which is a ${EXPECTATION}, a folder for each repository, and any of ${others.join(', ')}.`;
  const judged = judgeFiles(entries.value, [EXPECTATION, ...others], why);
  if (!judged.ok) {
    return judged;
  }
  const names = entries.value.map(({ name }) => name).filter((name) => others.includes(name));
  return collect(await Promise.all(names.map(async (name) => readOne(fileSystem, folder, name))));
}

/** Read one case, each folder in it being a repository. */
export async function readCase(
  at: CaseFolder,
  fileSystem: PlanFileSystem,
): Promise<Result<CaseFiles, ReadError>> {
  const name = path.basename(at.folder);
  const beside = await readBeside(at, fileSystem);
  if (!beside.ok) {
    return within(name, beside);
  }
  const expectation = await readOne(fileSystem, at.folder, EXPECTATION);
  if (!expectation.ok) {
    return within(name, expectation);
  }
  const extra = beside.value.find((file) => file.path === EXTRA);
  const own = await readRepositories(at.folder, fileSystem);
  return map(within(name, own), (plans) => ({
    name,
    expectation: expectation.value.text,
    prints: beside.value.filter((file) => file !== extra),
    ...(extra !== undefined && { extra: extra.text }),
    ...plans,
  }));
}
