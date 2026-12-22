/**
 * The `worktree-env` command's file operations on the real file system.
 *
 * @packageDocumentation
 */

import {
  closeSync,
  lstatSync,
  openSync,
  readFileSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';

import { errorCodeOf } from '../core/error-code.js';

import type { EnvFiles } from './copy-env-files.js';

/** The real binding. `wx` creates exclusively: it refuses any entry already there, a link included. */
export const nodeEnvFiles: EnvFiles = {
  entryAt: (path) => {
    const stat = lstatSync(path, { throwIfNoEntry: false });
    if (stat === undefined) {
      return 'absent';
    }
    return stat.isFile() ? 'file' : 'other';
  },
  read: (path) => {
    const stat = statSync(path, { throwIfNoEntry: false });
    if (stat === undefined) {
      return undefined;
    }
    if (!stat.isFile()) {
      throw new Error('not a regular file');
    }
    return readFileSync(path);
  },
  openNew: (path, mode) => {
    try {
      return openSync(path, 'wx', mode);
    } catch (error) {
      if (error instanceof Error && errorCodeOf(error) === 'EEXIST') {
        return undefined;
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
