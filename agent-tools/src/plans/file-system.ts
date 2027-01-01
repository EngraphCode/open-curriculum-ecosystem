/**
 * The one place where the planning commands read a disk, and the reading of a
 * file or of a tree of files through it.
 *
 * The file system is injected, so a test hands over a small tree in memory.
 *
 * @packageDocumentation
 */

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import type { Quad } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';

import { errorCodeOf } from '../core/error-code.js';

/** What macOS writes into a folder that somebody opens. It is passed over wherever it stands. */
export const LEFT_BY_MACOS = '.DS_Store';

/** One entry of a folder. */
export interface FolderEntry {
  readonly name: string;
  readonly isDirectory: boolean;
  readonly isFile: boolean;
  /** A symbolic link, wherever it leads. It is then neither a folder nor a file. */
  readonly isLink: boolean;
}

/** What the planning commands ask of a file system. */
export interface PlanFileSystem {
  readonly readdir: (folder: string) => Promise<readonly FolderEntry[]>;
  /** The bytes of a file, since only whoever turns them into text can say that they are none. */
  readonly readFile: (file: string) => Promise<Uint8Array>;
}

/** The computer's own file system. */
export const nodeFileSystem: PlanFileSystem = {
  readdir: async (folder) => {
    const entries = await readdir(folder, { withFileTypes: true });
    return entries.map((entry) => ({
      name: entry.name,
      isDirectory: entry.isDirectory(),
      isFile: entry.isFile(),
      isLink: entry.isSymbolicLink(),
    }));
  },
  readFile: async (file) => readFile(file),
};

/** A file by its path, with a `/` between its parts, from the folder it was read from. */
export interface TextFile {
  readonly path: string;
  readonly text: string;
}

/** What a file says beside its text, where it holds a plan whose prose stands in entries, or whose gains are data. */
export interface WithEntries {
  /** What is said of the entries, of what they tell to wait or not to wait, of the orders of lists and of the gains, which no page has. */
  readonly setAside?: readonly Quad[];
  /** The statements by which the plan has the gains of its file, in their order. */
  readonly gains?: readonly Quad[];
}

/** A plan as the text of its page, with what its file says of its entries. */
export interface PlanFile extends TextFile, WithEntries {}

/**
 * Why nothing could be read.
 *
 * - `bad-root-name`: a root's name cannot be the last part of a repository's
 *   address, or two roots have one name.
 * - `missing-root`: a root's folder is not there, or a file is in its place.
 * - `missing-file`: another folder or file that has to be there is not.
 * - `unreadable`: a file or a folder is there and could not be read, or a file
 *   is in the place of a folder.
 * - `not-utf-8`: a file is saved in another encoding, so that letters of it would be lost.
 * - `link`: a folder that is read holds a symbolic link. None is followed.
 * - `stray-file`: a root holds something that is no plan, or a folder of rules or of queries
 *   something that is no rule or no query.
 */
export interface ReadError {
  readonly name:
    | 'bad-root-name'
    | 'missing-root'
    | 'missing-file'
    | 'unreadable'
    | 'not-utf-8'
    | 'link'
    | 'stray-file';
  readonly message: string;
  readonly cause?: Error;
}

/** Read what a folder holds, links among it. It is a `missing-file` where it is no folder, or is gone. */
export const entriesIn = async (
  fileSystem: PlanFileSystem,
  folder: string,
): Promise<Result<readonly FolderEntry[], ReadError>> =>
  attempt(folder, fileSystem.readdir(folder));

async function attempt<T>(place: string, read: Promise<T>): Promise<Result<T, ReadError>> {
  try {
    return ok(await read);
  } catch (error) {
    const cause = error instanceof Error ? error : new Error(String(error));
    const code = errorCodeOf(cause);
    return err(
      code === 'ENOENT' || code === 'ENOTDIR'
        ? { name: 'missing-file', message: `${place} is not there.`, cause }
        : {
            name: 'unreadable',
            message: `${place} could not be read (${code ?? 'no code'}).`,
            cause,
          },
    );
  }
}

/**
 * Read what a folder holds, in the order of the names' code units.
 *
 * A symbolic link in it is an error, since to pass over one would hide a file.
 * The folder itself may be reached by a link.
 */
export async function readFolder(
  fileSystem: PlanFileSystem,
  folder: string,
): Promise<Result<readonly FolderEntry[], ReadError>> {
  const entries = await attempt(folder, fileSystem.readdir(folder));
  if (!entries.ok) {
    const { cause } = entries.error;
    return cause !== undefined && errorCodeOf(cause) === 'ENOTDIR'
      ? err({ name: 'unreadable', message: `${folder} is not a folder.`, cause })
      : entries;
  }
  const sorted = entries.value.toSorted((a, b) => (a.name < b.name ? -1 : 1));
  const link = sorted.find(({ isLink }) => isLink);
  return link === undefined
    ? ok(sorted)
    : err({
        name: 'link',
        message: `${path.join(folder, link.name)} is a symbolic link, and none is followed. Put the file or the folder itself there.`,
      });
}

/** Refuses what is no UTF-8, and leaves a byte order mark in the text, for the reader of the file to see. */
const UTF_8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

function decode(file: string, bytes: Uint8Array): Result<string, ReadError> {
  try {
    return ok(UTF_8.decode(bytes));
  } catch (error) {
    return err({
      name: 'not-utf-8',
      message: `${file} is not saved as UTF-8, so letters of it would be lost. Save it as UTF-8.`,
      ...(error instanceof Error && { cause: error }),
    });
  }
}

/** Read one file, by its path from a folder. */
export async function readOne(
  fileSystem: PlanFileSystem,
  folder: string,
  relative: string,
): Promise<Result<TextFile, ReadError>> {
  const file = path.join(folder, relative);
  const bytes = await attempt(file, fileSystem.readFile(file));
  const text = bytes.ok ? decode(file, bytes.value) : bytes;
  return text.ok ? ok({ path: relative, text: text.value }) : text;
}

/**
 * Read every wanted file under a folder, at any depth, in the order of the names.
 *
 * @param whyStray - Why a thing of this name, which is not wanted, is refused as
 *   a `stray-file`: words that follow its path. Nothing, when it is passed over.
 *   Without this, everything that is not wanted is passed over.
 */
export async function readTree(
  fileSystem: PlanFileSystem,
  folder: string,
  isWanted: (name: string) => boolean,
  whyStray: (name: string) => string | undefined = () => undefined,
): Promise<Result<readonly TextFile[], ReadError>> {
  const paths = await findFiles(fileSystem, folder, { isWanted, whyStray }, '');
  if (!paths.ok) {
    return paths;
  }
  const files: TextFile[] = [];
  for (const relative of paths.value) {
    const file = await readOne(fileSystem, folder, relative);
    if (!file.ok) {
      return file;
    }
    files.push(file.value);
  }
  return ok(files);
}

/** What to do with what is no folder, by its name. */
interface Sieve {
  readonly isWanted: (name: string) => boolean;
  readonly whyStray: (name: string) => string | undefined;
}

/** The path of an entry that is no folder, when it is a wanted file; nothing, when it is passed over. */
function sift(
  { name, isFile }: FolderEntry,
  folder: string,
  relative: string,
  { isWanted, whyStray }: Sieve,
): Result<readonly string[], ReadError> {
  if (isFile && isWanted(name)) {
    return ok([relative]);
  }
  const why = whyStray(name);
  return why === undefined
    ? ok([])
    : err({ name: 'stray-file', message: `${path.join(folder, relative)} ${why}` });
}

/** The path of every wanted file from `folder`, of those inside its folder `within`. */
async function findFiles(
  fileSystem: PlanFileSystem,
  folder: string,
  sieve: Sieve,
  within: string,
): Promise<Result<readonly string[], ReadError>> {
  const entries = await readFolder(fileSystem, path.join(folder, within));
  if (!entries.ok) {
    return entries;
  }
  const paths: string[] = [];
  for (const entry of entries.value) {
    const relative = path.posix.join(within, entry.name);
    const found = entry.isDirectory
      ? await findFiles(fileSystem, folder, sieve, relative)
      : sift(entry, folder, relative, sieve);
    if (!found.ok) {
      return found;
    }
    paths.push(...found.value);
  }
  return ok(paths);
}
