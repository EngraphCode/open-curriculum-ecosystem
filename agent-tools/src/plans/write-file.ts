/**
 * The one place where the `plans` command writes to a disk. A file that is there is changed whole or
 * not at all, and a new one never takes the place of another.
 *
 * @packageDocumentation
 */

import { access, constants, mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { atomicTextWriter, nodeAtomicFileSystem } from '../collaboration-state/atomic-file.js';
import { errorCodeOf } from '../core/error-code.js';
import { nodeFileSystem, type PlanFileSystem } from './file-system.js';

/** What a command that writes asks of a file system. */
export interface PlanWriter extends PlanFileSystem {
  /** Put a text in the place of a file that is there: all of it, or none, and then the file is as it was. */
  readonly writeFile: (file: string, text: string) => Promise<void>;
  /**
   * Write a new file, with the folders that it lies in. It fails where anything is there already. A
   * disk that fails midway can leave a part of the file.
   */
  readonly createFile: (file: string, text: string) => Promise<void>;
}

/** The folder is not synced: that comes after the text is in place, and would call it not written if it failed. */
const putInPlace = atomicTextWriter({
  ...nodeAtomicFileSystem(),
  syncDirectory: async () => undefined,
});

/** The part of a file's mode that says who may do what with it. */
const PERMISSIONS = 0o7777;

/** The computer's own file system, to read and to write. */
export const nodeWriter: PlanWriter = {
  ...nodeFileSystem,
  writeFile: async (file, text) => {
    // A new file takes the place of the old one, which would not stop it by being closed to writing.
    await access(file, constants.W_OK);
    const { mode } = await stat(file);
    await putInPlace(file, text, { mode: mode & PERMISSIONS });
  },
  createFile: async (file, text) => {
    await mkdir(path.dirname(file), { recursive: true });
    // The flag has the disk itself refuse a file that is there, so that none can come in between.
    await writeFile(file, text, { flag: 'wx' });
  },
};

/** Why a file could not be written. */
export interface WriteError {
  readonly name: 'unwritable' | 'already-there';
  readonly message: string;
  readonly cause: Error;
}

/** Write one file, whole or not at all. */
export async function writeOne(
  fileSystem: PlanWriter,
  file: string,
  text: string,
): Promise<Result<void, WriteError>> {
  try {
    return ok(await fileSystem.writeFile(file, text));
  } catch (error) {
    const cause = error instanceof Error ? error : new Error(String(error));
    const code = errorCodeOf(cause) ?? 'no code';
    const message = `It could not be written (${code}), and is as it was.`;
    return err({ name: 'unwritable', message, cause });
  }
}

/** Write one file that is not there yet. */
export async function createOne(
  fileSystem: PlanWriter,
  file: string,
  text: string,
): Promise<Result<void, WriteError>> {
  try {
    return ok(await fileSystem.createFile(file, text));
  } catch (error) {
    const cause = error instanceof Error ? error : new Error(String(error));
    const code = errorCodeOf(cause) ?? 'no code';
    return err(
      code === 'EEXIST'
        ? {
            name: 'already-there',
            message: 'It is there already, and is as it was. Name a file that is not there.',
            cause,
          }
        : {
            name: 'unwritable',
            message: `It could not be written (${code}), and may be there in part. If it is, the next try says that it is there already: look at it, and take it out before you try again.`,
            cause,
          },
    );
  }
}
