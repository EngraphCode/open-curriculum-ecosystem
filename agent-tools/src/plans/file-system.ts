/**
 * The one place where the planning commands read a disk, and the reading of a
 * file or of a folder through it.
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
import { withSlashes } from '../core/path-separators.js';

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
  /**
   * Names what was read with `/` between its parts on every system. A message of the planning commands on the
   * checkout that they run in is no error of this kind, and names its folder in the form of the system.
   */
  readonly message: string;
  /** What of the text is whole where letters of it are lost, for the ids that stand in it. */
  readonly textInPart?: string;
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
        ? { name: 'missing-file', message: `${withSlashes(place)} is not there.`, cause }
        : {
            name: 'unreadable',
            message: `${withSlashes(place)} could not be read (${code ?? 'no code'}).`,
            cause,
          },
    );
  }
}

/** Say of a symbolic link that it is not followed. */
export const linkError = (place: string): ReadError => ({
  name: 'link',
  message: `${withSlashes(place)} is a symbolic link, and none is followed. Put the file or the folder itself there.`,
});

/** List what a folder holds, links among it, in the order of the names' code units. */
export async function listFolder(
  fileSystem: PlanFileSystem,
  folder: string,
): Promise<Result<readonly FolderEntry[], ReadError>> {
  const entries = await attempt(folder, fileSystem.readdir(folder));
  if (!entries.ok) {
    const { cause } = entries.error;
    return cause !== undefined && errorCodeOf(cause) === 'ENOTDIR'
      ? err({ name: 'unreadable', message: `${withSlashes(folder)} is not a folder.`, cause })
      : entries;
  }
  return ok(entries.value.toSorted((a, b) => (a.name < b.name ? -1 : 1)));
}

/**
 * Read what a folder holds, in the same order. A symbolic link in it is an error, since to pass over
 * one would hide a file. The folder itself may be reached by a link.
 */
export async function readFolder(
  fileSystem: PlanFileSystem,
  folder: string,
): Promise<Result<readonly FolderEntry[], ReadError>> {
  const entries = await listFolder(fileSystem, folder);
  const link = entries.ok ? entries.value.find(({ isLink }) => isLink) : undefined;
  return link === undefined ? entries : err(linkError(path.join(folder, link.name)));
}

/** Refuses what is no UTF-8, and leaves a byte order mark in the text, for the reader of the file to see. */
const UTF_8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

function decode(file: string, bytes: Uint8Array): Result<string, ReadError> {
  try {
    return ok(UTF_8.decode(bytes));
  } catch (error) {
    return err({
      name: 'not-utf-8',
      message: `${withSlashes(file)} is not saved as UTF-8, so letters of it would be lost. Save it as UTF-8.`,
      // In UTF-16 a null stands beside each letter of an id.
      textInPart: new TextDecoder().decode(bytes).replaceAll('\0', ''),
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

/** The first place on the way to a file, from a folder, that is a symbolic link. */
async function linkOnTheWay(
  fileSystem: PlanFileSystem,
  folder: string,
  relative: string,
): Promise<string | undefined> {
  let within = folder;
  for (const name of relative.split('/')) {
    const entries = await entriesIn(fileSystem, within);
    within = path.join(within, name);
    if (entries.ok && entries.value.some((entry) => entry.isLink && entry.name === name)) {
      return within;
    }
  }
  return undefined;
}

/** Read one file, by its path from a folder, and refuse it where it is reached from there by a symbolic link. */
export async function readOneUnlinked(
  fileSystem: PlanFileSystem,
  folder: string,
  relative: string,
): Promise<Result<TextFile, ReadError>> {
  const link = await linkOnTheWay(fileSystem, folder, relative);
  return link === undefined ? readOne(fileSystem, folder, relative) : err(linkError(link));
}
