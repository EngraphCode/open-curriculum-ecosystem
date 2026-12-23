/**
 * The one place where the planning commands touch a disk, and the reading of a
 * file or of a tree of files through it.
 *
 * The file system is injected, so a test hands over a small tree in memory.
 *
 * @packageDocumentation
 */

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { errorCodeOf } from '../core/error-code.js';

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
  readonly readFile: (file: string) => Promise<string>;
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
  readFile: async (file) => readFile(file, 'utf8'),
};

/** A file by its path, with a `/` between its parts, from the folder it was read from. */
export interface TextFile {
  readonly path: string;
  readonly text: string;
}

/**
 * Why nothing could be read.
 *
 * - `bad-root-name`: a root's name cannot be the last part of a repository's
 *   address, or two roots have one name.
 * - `missing-root`: a root's folder is not there.
 * - `missing-file`: another folder or file that has to be there is not.
 * - `unreadable`: a file or a folder is there and could not be read.
 * - `link`: a folder that is read holds a symbolic link. None is followed.
 * - `stray-file`: a case holds something that is no part of a case.
 */
export interface ReadError {
  readonly name:
    'bad-root-name' | 'missing-root' | 'missing-file' | 'unreadable' | 'link' | 'stray-file';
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
    return entries;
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

/** Read one file, by its path from a folder. */
export async function readOne(
  fileSystem: PlanFileSystem,
  folder: string,
  relative: string,
): Promise<Result<TextFile, ReadError>> {
  const file = path.join(folder, relative);
  const text = await attempt(file, fileSystem.readFile(file));
  return text.ok ? ok({ path: relative, text: text.value }) : text;
}

/** Read every wanted file under a folder, at any depth, in the order of the names. */
export async function readTree(
  fileSystem: PlanFileSystem,
  folder: string,
  isWanted: (name: string) => boolean,
): Promise<Result<readonly TextFile[], ReadError>> {
  const paths = await findFiles(fileSystem, folder, isWanted, '');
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

/** The path of every wanted file from `folder`, of those inside its folder `within`. */
async function findFiles(
  fileSystem: PlanFileSystem,
  folder: string,
  isWanted: (name: string) => boolean,
  within: string,
): Promise<Result<readonly string[], ReadError>> {
  const entries = await readFolder(fileSystem, path.join(folder, within));
  if (!entries.ok) {
    return entries;
  }
  const paths: string[] = [];
  for (const { name, isDirectory, isFile } of entries.value) {
    const relative = path.posix.join(within, name);
    if (isFile && isWanted(name)) {
      paths.push(relative);
    }
    const inside = isDirectory ? await findFiles(fileSystem, folder, isWanted, relative) : ok([]);
    if (!inside.ok) {
      return inside;
    }
    paths.push(...inside.value);
  }
  return ok(paths);
}
