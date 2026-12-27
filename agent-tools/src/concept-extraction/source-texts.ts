/**
 * Checks the texts that a run is given, before anything is cut.
 *
 * @packageDocumentation
 */

import { basename, extname } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

/** The name that a text has in the run's folder. */
export function nameOf(path: string): string {
  return basename(path, extname(path)).replaceAll(/\s+/g, '-');
}

/** Refuse two texts of one name. Many disks take `Guide` and `guide` for one file. */
export function refuseSameNames(paths: readonly string[]): Result<null, Error> {
  const seen = new Map<string, string>();
  for (const path of paths) {
    const name = nameOf(path).normalize('NFC').toLowerCase();
    const other = seen.get(name);
    if (other !== undefined) {
      return err(
        new Error(
          `these two would have one name in the run: ${other} and ${path}. Rename one, or copy it to a name that holds its folder's`,
        ),
      );
    }
    seen.set(name, path);
  }
  return ok(null);
}

/** Read the content of a file as plain text in UTF-8, or say that it is none. */
export function decodeText(content: Uint8Array): Result<string, Error> {
  const none = err(
    new Error('this is not plain text in UTF-8. Turn it into text or Markdown first'),
  );
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(content);
    return text.includes('\0') ? none : ok(text);
  } catch {
    return none;
  }
}
