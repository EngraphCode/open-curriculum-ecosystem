/**
 * The files and the clock of a real computer, for the hooks of Claude Code that remember something
 * between two events.
 *
 * @packageDocumentation
 */

import {
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname } from 'node:path';

import { errorCodeOf } from '../core/error-code.js';
import { failureAsError } from '../core/failure-as-error.js';

/** What such a hook takes from the computer. */
export interface FilePorts {
  readonly now: () => Date;
  /** The text of a file; `undefined` where it cannot be read. */
  readonly readText: (path: string) => string | undefined;
  /** The names in a folder; none where it cannot be read. */
  readonly list: (folder: string) => readonly string[];
  /** Write a whole file, and the folders above it. */
  readonly writeText: (path: string, text: string) => void;
  /** Do something that no second process may do at the same time; nothing where one is at it. */
  readonly alone: (lock: string, act: () => void) => void;
}

/** A lock that is older was left by a process that ended while it held it. */
const LOCK_LEFT_BEHIND_MS = 60_000;

/** The real computer. A write that fails throws, so that nothing is done that cannot be remembered. */
export const nodeFilePorts: FilePorts = {
  now: () => new Date(),
  readText,
  list,
  writeText: (path, text) => {
    mkdirSync(dirname(path), { recursive: true });
    const beside = `${path}.${process.pid}.tmp`;
    writeFileSync(beside, text, { mode: 0o600 });
    renameSync(beside, path);
  },
  alone,
};

function readText(path: string): string | undefined {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return undefined;
  }
}

function list(folder: string): readonly string[] {
  try {
    return readdirSync(folder);
  } catch {
    return [];
  }
}

function alone(lock: string, act: () => void): void {
  mkdirSync(dirname(lock), { recursive: true });
  removeLockLeftBehind(lock);
  try {
    mkdirSync(lock);
  } catch (error) {
    if (errorCodeOf(failureAsError(error, 'hook lock')) === 'EEXIST') {
      return;
    }
    throw error;
  }
  try {
    act();
  } finally {
    rmdirSync(lock);
  }
}

/** Remove an old lock. One that is dated ahead, by a clock that was set back, is as old. */
function removeLockLeftBehind(lock: string): void {
  const found = statSync(lock, { throwIfNoEntry: false });
  if (found !== undefined && Math.abs(Date.now() - found.mtimeMs) > LOCK_LEFT_BEHIND_MS) {
    rmSync(lock, { recursive: true, force: true });
  }
}
