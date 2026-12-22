/**
 * The `worktree-env` command's file operations on the real file system.
 *
 * @packageDocumentation
 */

import {
  closeSync,
  fstatSync,
  lstatSync,
  openSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';

import { errorCodeOf } from '../core/error-code.js';
import { NON_BLOCKING_READ_FLAGS } from '../core/no-follow-read.js';

import type { EnvFiles } from './copy-env-files.js';

/**
 * A regular file's bytes, or `undefined` when nothing is there. The kind is
 * read from the open descriptor, so what is checked is what is read, and a
 * pipe is refused, never waited on.
 */
function readRegularFile(path: string): Uint8Array | undefined {
  let descriptor: number;
  try {
    descriptor = openSync(path, NON_BLOCKING_READ_FLAGS);
  } catch (error) {
    if (error instanceof Error && errorCodeOf(error) === 'ENOENT') {
      return undefined;
    }
    throw error;
  }
  try {
    if (!fstatSync(descriptor).isFile()) {
      throw new Error('not a regular file');
    }
    return readFileSync(descriptor);
  } finally {
    closeSync(descriptor);
  }
}

/** The real binding. `wx` creates exclusively: it refuses any entry already there, a link included. */
export const nodeEnvFiles: EnvFiles = {
  entryAt: (path) => {
    const stat = lstatSync(path, { throwIfNoEntry: false });
    if (stat === undefined) {
      return 'absent';
    }
    return stat.isFile() ? 'file' : 'other';
  },
  read: readRegularFile,
  openNew: (path, mode) => {
    try {
      return openSync(path, 'wx', mode);
    } catch (error) {
      const code = error instanceof Error ? errorCodeOf(error) : undefined;
      if (code === 'EEXIST') {
        return 'taken';
      }
      if (code === 'ENOENT') {
        return 'no folder';
      }
      throw error;
    }
  },
  write: (descriptor, content) => {
    writeFileSync(descriptor, content);
  },
  close: (descriptor) => {
    closeSync(descriptor);
  },
  remove: (path) => {
    unlinkSync(path);
  },
};
