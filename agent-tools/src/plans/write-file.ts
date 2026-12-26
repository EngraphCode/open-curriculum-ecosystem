/**
 * The one place where the `plans` command writes to a disk, each file whole or not at all.
 *
 * @packageDocumentation
 */

import { access, constants, stat } from 'node:fs/promises';

import { err, ok, type Result } from '@oaknational/result';

import { atomicTextWriter, nodeAtomicFileSystem } from '../collaboration-state/atomic-file.js';
import { errorCodeOf } from '../core/error-code.js';
import { nodeFileSystem, type PlanFileSystem } from './file-system.js';

/** What a command that writes asks of a file system. */
export interface PlanWriter extends PlanFileSystem {
  /** Put a text in the place of a file that is there: all of it, or none, and then the file is as it was. */
  readonly writeFile: (file: string, text: string) => Promise<void>;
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
};

/** Why a file could not be written. */
export interface WriteError {
  readonly name: 'unwritable';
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
