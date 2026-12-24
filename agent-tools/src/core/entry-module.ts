import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Whether Node was started with this module, and so whether it is to run as a
 * program or only to be imported. Real paths are compared, so the answer is the
 * same where the checkout is reached through a link.
 *
 * @param moduleUrl - the caller's `import.meta.url`.
 * @param entryPath - the script Node was started with: `process.argv[1]`.
 * @param realpath - reads a path's real path; tests give a pure one.
 * @throws when either real path cannot be read, so that a program never ends in
 *   silence without having run.
 */
export function isEntryModule(
  moduleUrl: string,
  entryPath: string | undefined,
  realpath: (path: string) => string = (path) => realpathSync(path),
): boolean {
  return entryPath !== undefined && realpath(entryPath) === realpath(fileURLToPath(moduleUrl));
}
