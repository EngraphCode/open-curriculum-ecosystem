/**
 * The real disk, for the `graph-check` command.
 *
 * @packageDocumentation
 */

import { open, readdir } from 'node:fs/promises';
import path from 'node:path';

import { err, ok } from '@oaknational/result';

import { errorCodeOf } from '../core/error-code.js';
import { NO_FOLLOW_READ_FLAGS } from '../core/no-follow-read.js';
import { IS_LINK, type Disk } from './find-files.js';

const asError = (error: unknown): Error =>
  error instanceof Error ? error : new Error(String(error), { cause: error });

/**
 * Read a file through one opening, which refuses a link, so that the file cannot change between a check and the read.
 * Windows has no such refusal: there a link is followed, and what it leads to is read.
 */
async function readOnce(file: string): Promise<string> {
  const handle = await open(file, NO_FOLLOW_READ_FLAGS);
  try {
    return await handle.readFile('utf8');
  } finally {
    await handle.close();
  }
}

/** Files as Node reads them. A link is listed, and is refused when it is read. */
export const nodeDisk: Disk = {
  list: async (folder) => {
    try {
      const entries = await readdir(folder, { recursive: true, withFileTypes: true });
      return ok(
        entries
          .filter((entry) => !entry.isDirectory())
          .map((entry) => ({
            path: path.relative(folder, path.join(entry.parentPath, entry.name)),
            isLink: entry.isSymbolicLink(),
          })),
      );
    } catch (error) {
      return err(asError(error));
    }
  },
  read: async (file) => {
    try {
      return ok(await readOnce(file));
    } catch (error) {
      const failure = asError(error);
      const code = errorCodeOf(failure);
      if (code === 'ELOOP') {
        return err(new Error(IS_LINK, { cause: failure }));
      }
      return err(code === 'ENOENT' ? 'missing' : failure);
    }
  },
};
