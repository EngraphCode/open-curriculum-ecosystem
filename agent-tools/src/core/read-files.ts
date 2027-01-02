/**
 * The reading of a file or of a folder through a file system that is handed in.
 *
 * A test hands over a small tree in memory.
 *
 * @packageDocumentation
 */

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { errorCodeOf } from './error-code.js';
import { withSlashes } from './path-separators.js';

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

/** What a command that only reads asks of a file system. */
export interface ReadingFileSystem {
  readonly readdir: (folder: string) => Promise<readonly FolderEntry[]>;
  /** The bytes of a file, since only whoever turns them into text can say that they are none. */
  readonly readFile: (file: string) => Promise<Uint8Array>;
}

/** The computer's own file system. */
export const nodeFileSystem: ReadingFileSystem = {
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

/**
 * Why nothing could be read.
 *
 * - `missing-file`: a folder or a file that has to be there is not.
 * - `unreadable`: a file or a folder is there and could not be read, or a file
 *   is in the place of a folder.
 * - `not-utf-8`: a file is saved in another encoding, so that letters of it would be lost.
 * - `link`: a folder that is read holds a symbolic link. None is followed.
 * - `stray-file`: a folder holds something that does not belong in it.
 */
export interface ReadError {
  readonly name: 'missing-file' | 'unreadable' | 'not-utf-8' | 'link' | 'stray-file';
  /** Names what was read with `/` between its parts on every system. */
  readonly message: string;
  readonly cause?: Error;
}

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
  fileSystem: ReadingFileSystem,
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

/** Refuses what is no UTF-8, and leaves a byte order mark in the text, for the reader of the file to see. */
const UTF_8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

function decode(file: string, bytes: Uint8Array): Result<string, ReadError> {
  try {
    return ok(UTF_8.decode(bytes));
  } catch (error) {
    return err({
      name: 'not-utf-8',
      message: `${withSlashes(file)} is not saved as UTF-8, so letters of it would be lost. Save it as UTF-8.`,
      ...(error instanceof Error && { cause: error }),
    });
  }
}

/** Read one file, by its path from a folder. */
export async function readOne(
  fileSystem: ReadingFileSystem,
  folder: string,
  relative: string,
): Promise<Result<TextFile, ReadError>> {
  const file = path.join(folder, relative);
  const bytes = await attempt(file, fileSystem.readFile(file));
  const text = bytes.ok ? decode(file, bytes.value) : bytes;
  return text.ok ? ok({ path: relative, text: text.value }) : text;
}
