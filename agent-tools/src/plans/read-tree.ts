/**
 * The reading of a tree of files: as a whole, or with each file that cannot be read given beside the
 * others.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { withSlashes } from '../core/path-separators.js';
import {
  linkError,
  listFolder,
  readOne,
  type FolderEntry,
  type PlanFileSystem,
  type ReadError,
  type TextFile,
} from './file-system.js';
import { asUnread, type Unread } from './unread.js';

/** A file or a folder that cannot be read, by its path from the folder that was asked for. */
interface UnreadInTree extends Unread {
  readonly error: ReadError;
}

/** What a tree holds, and what of it cannot be read. */
interface TreeRead {
  readonly files: readonly TextFile[];
  readonly unread: readonly UnreadInTree[];
}

/** What to do with what is no folder, by its name. */
interface Sieve {
  readonly isWanted: (name: string) => boolean;
  readonly whyStray: (name: string) => string | undefined;
}

/** The path of every wanted file, and what is in their place. */
interface Found {
  readonly paths: readonly string[];
  readonly unread: readonly UnreadInTree[];
}

const isNot = (relative: string, error: ReadError): Found => ({
  paths: [],
  unread: [asUnread(relative, error)],
});

/** An entry that is no folder: a wanted file, one that is passed over, or one that cannot be read. */
function sift(
  { name, isFile, isLink }: FolderEntry,
  folder: string,
  relative: string,
  { isWanted, whyStray }: Sieve,
): Found {
  if (isLink) {
    return isNot(relative, linkError(path.join(folder, relative)));
  }
  if (isFile && isWanted(name)) {
    return { paths: [relative], unread: [] };
  }
  const why = whyStray(name);
  return why === undefined
    ? { paths: [], unread: [] }
    : isNot(relative, {
        name: 'stray-file',
        message: `${withSlashes(path.join(folder, relative))} ${why}`,
      });
}

/** The path of every wanted file from `folder`, of those inside its folder `within`. */
async function findFiles(
  fileSystem: PlanFileSystem,
  folder: string,
  sieve: Sieve,
  within: string,
): Promise<Result<Found, ReadError>> {
  const entries = await listFolder(fileSystem, path.join(folder, within));
  if (!entries.ok) {
    return entries;
  }
  const all: Found[] = [];
  for (const entry of entries.value) {
    const relative = path.posix.join(within, entry.name);
    if (entry.isDirectory) {
      const inside = await findFiles(fileSystem, folder, sieve, relative);
      all.push(inside.ok ? inside.value : isNot(relative, inside.error));
    } else {
      all.push(sift(entry, folder, relative, sieve));
    }
  }
  return ok({
    paths: all.flatMap(({ paths }) => paths),
    unread: all.flatMap(({ unread }) => unread),
  });
}

/**
 * Read every wanted file under a folder, at any depth, in the order of the names, and give with why
 * each thing in it that cannot be read: a symbolic link, which is never followed, a file or a folder that
 * the disk does not give, a file that is no UTF-8, and a stray one. It is an error only where the disk
 * does not give the folder itself.
 *
 * @param whyStray - Why a thing of this name, which is not wanted, is given as
 *   a `stray-file`: words that follow its path. Nothing, when it is passed over.
 *   Without this, everything that is not wanted is passed over.
 */
export async function readTreeInPart(
  fileSystem: PlanFileSystem,
  folder: string,
  isWanted: (name: string) => boolean,
  whyStray: (name: string) => string | undefined = () => undefined,
): Promise<Result<TreeRead, ReadError>> {
  const found = await findFiles(fileSystem, folder, { isWanted, whyStray }, '');
  if (!found.ok) {
    return found;
  }
  const files: TextFile[] = [];
  const unread = [...found.value.unread];
  for (const relative of found.value.paths) {
    const file = await readOne(fileSystem, folder, relative);
    if (file.ok) {
      files.push(file.value);
    } else {
      unread.push(asUnread(relative, file.error));
    }
  }
  return ok({ files, unread });
}

/** Read the same files where each has to be read, so that the first thing that cannot be ends the reading. */
export async function readTree(
  ...asked: Parameters<typeof readTreeInPart>
): Promise<Result<readonly TextFile[], ReadError>> {
  const read = await readTreeInPart(...asked);
  if (!read.ok) {
    return read;
  }
  const [first] = read.value.unread;
  return first === undefined ? ok(read.value.files) : err(first.error);
}
