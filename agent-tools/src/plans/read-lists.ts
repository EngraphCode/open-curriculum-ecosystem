/**
 * The files under `cases/` that are no case by themselves: the lists of parts, and
 * the lists of what must be proved.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, map, ok, type Result } from '@oaknational/result';

import {
  readFolder,
  readTree,
  type PlanFileSystem,
  type ReadError,
  type TextFile,
} from './file-system.js';
import { judgeFiles, LEFT_BY_MACOS } from './read-case.js';
import { ALL_CASES_FOLDER } from './read-cases.js';

/** Everything that may stand under `cases/`. */
const FOLDERS: readonly string[] = ['base', 'lists', 'parts', 'prints', 'rules'];
const LISTS: readonly string[] = ['stage-1.json', 'stage-2.json'];

/** The files that stand beside the cases, each known by its path from `cases/`. */
interface ListFiles {
  /** The lists of parts, each a list of changes to the base set. */
  readonly parts: readonly TextFile[];
  /** The lists of what must be proved. */
  readonly lists: readonly TextFile[];
}

/** Refuse whatever stands under `cases/` and is read by nothing. */
async function judgeAll(
  folder: string,
  fileSystem: PlanFileSystem,
): Promise<Result<undefined, ReadError>> {
  const entries = await readFolder(fileSystem, folder);
  if (!entries.ok) {
    return entries;
  }
  const why = `has no place in ${folder}, which holds the folders ${FOLDERS.join(', ')} and nothing else.`;
  const stray = entries.value.find(
    ({ name, isDirectory }) => isDirectory && !FOLDERS.includes(name),
  );
  return stray === undefined
    ? judgeFiles(entries.value, [], why)
    : err({ name: 'stray-file', message: `${stray.name} ${why}` });
}

/** Read the files of one folder, which need not be there and holds nothing else. */
async function readOneFolder(
  at: { readonly folder: string; readonly name: string; readonly holds: string },
  isWanted: (name: string) => boolean,
  fileSystem: PlanFileSystem,
): Promise<Result<readonly TextFile[], ReadError>> {
  const whyStray = (name: string): string | undefined =>
    name === LEFT_BY_MACOS ? undefined : `has no place there: the folder holds ${at.holds}.`;
  const folder = path.join(at.folder, at.name);
  const files = await readTree(fileSystem, folder, isWanted, whyStray);
  if (!files.ok) {
    return files.error.name === 'missing-file' ? ok([]) : files;
  }
  return ok(files.value.map((file) => ({ ...file, path: `${at.name}/${file.path}` })));
}

/** Read the lists of the repository at `cwd`, and refuse what has no place under `cases/`. */
export async function readListFiles(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<ListFiles, ReadError>> {
  const folder = path.join(cwd, ALL_CASES_FOLDER);
  const judged = await judgeAll(folder, fileSystem);
  if (!judged.ok) {
    return judged;
  }
  const parts = await readOneFolder(
    { folder, name: 'parts', holds: 'files whose names end in .json' },
    (name) => name.endsWith('.json'),
    fileSystem,
  );
  if (!parts.ok) {
    return parts;
  }
  const lists = await readOneFolder(
    { folder, name: 'lists', holds: LISTS.join(' and ') },
    (name) => LISTS.includes(name),
    fileSystem,
  );
  return map(lists, (value) => ({ parts: parts.value, lists: value }));
}
