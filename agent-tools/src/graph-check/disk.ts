/**
 * The real disk, for the `graph-check` command.
 *
 * @packageDocumentation
 */

import { lstat, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import { err, ok } from '@oaknational/result';

import { errorCodeOf } from '../core/error-code.js';
import type { Disk } from './find-files.js';

const asError = (error: unknown): Error =>
  error instanceof Error ? error : new Error(String(error), { cause: error });

/** Files as Node reads them. A link is refused, since what it leads to would be read as two files. */
export const nodeDisk: Disk = {
  list: async (folder) => {
    try {
      const entries = await readdir(folder, { recursive: true, withFileTypes: true });
      return ok(
        entries
          .filter((entry) => entry.isFile())
          .map(({ parentPath, name }) => path.relative(folder, path.join(parentPath, name))),
      );
    } catch (error) {
      return err(asError(error));
    }
  },
  read: async (file) => {
    try {
      return (await lstat(file)).isSymbolicLink()
        ? err(new Error('it is a link. Name the file that it leads to.'))
        : ok(await readFile(file, 'utf8'));
    } catch (error) {
      const failure = asError(error);
      return err(errorCodeOf(failure) === 'ENOENT' ? 'missing' : failure);
    }
  },
};
