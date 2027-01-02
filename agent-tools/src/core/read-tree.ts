/**
 * The reading of every wanted file under a folder, at any depth.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { withSlashes } from './path-separators.js';
import {
  linkError,
  listFolder,
  readOne,
  type FolderEntry,
  type ReadError,
  type ReadingFileSystem,
  type TextFile,
} from './read-files.js';

/** Which files are wanted, by name, and why one that is not is an error. */
interface Sieve {
  readonly isWanted: (name: string) => boolean;
  readonly whyStray: (name: string) => string | undefined;
}

/** What is wrong with an entry that is no folder and is not wanted, if anything is. */
function refusalOf(
  { name, isLink }: FolderEntry,
  place: string,
  { whyStray }: Sieve,
): ReadError | undefined {
  if (isLink) {
    return linkError(place);
  }
  const why = whyStray(name);
  return why === undefined
    ? undefined
    : { name: 'stray-file', message: `${withSlashes(place)} ${why}` };
}

/** The path from `folder` of every wanted file inside its folder `within`. */
async function findFiles(
  fileSystem: ReadingFileSystem,
  folder: string,
  sieve: Sieve,
  within: string,
): Promise<Result<readonly string[], ReadError>> {
  const entries = await listFolder(fileSystem, path.join(folder, within));
  if (!entries.ok) {
    return entries;
  }
  const found: string[] = [];
  for (const entry of entries.value) {
    const relative = path.posix.join(within, entry.name);
    if (entry.isDirectory) {
      const inside = await findFiles(fileSystem, folder, sieve, relative);
      if (!inside.ok) {
        return inside;
      }
      found.push(...inside.value);
    } else if (entry.isFile && sieve.isWanted(entry.name)) {
      found.push(relative);
    } else {
      const refusal = refusalOf(entry, path.join(folder, relative), sieve);
      if (refusal !== undefined) {
        return err(refusal);
      }
    }
  }
  return ok(found);
}

/**
 * Read every wanted file under a folder, at any depth, in the order of the names, and stop at the first
 * thing in it that cannot be read. A symbolic link is never followed.
 *
 * @param whyStray - Why a thing of this name, which is not wanted, is refused as
 *   a `stray-file`: words that follow its path. Nothing, when it is passed over.
 */
export async function readTree(
  fileSystem: ReadingFileSystem,
  folder: string,
  isWanted: (name: string) => boolean,
  whyStray: (name: string) => string | undefined,
): Promise<Result<readonly TextFile[], ReadError>> {
  const found = await findFiles(fileSystem, folder, { isWanted, whyStray }, '');
  if (!found.ok) {
    return found;
  }
  const files: TextFile[] = [];
  for (const relative of found.value) {
    const file = await readOne(fileSystem, folder, relative);
    if (!file.ok) {
      return file;
    }
    files.push(file.value);
  }
  return ok(files);
}
