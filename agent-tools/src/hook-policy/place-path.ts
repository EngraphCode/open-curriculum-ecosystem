import { isAbsolute, resolve } from 'node:path';

/**
 * A payload path placed in the file system, trimmed as the tools trim it: an absolute path with its `.` and `..` segments
 * resolved, so the scoping reads it where it lands, never inside a directory it climbs back
 * out of; a relative one (the `apply_patch` program's form) resolved against the payload's
 * working directory when that directory is absolute; otherwise left as it is, for the scoping
 * to read as unplaced. A relative working directory has no place of its own (it would be
 * completed from the hook process's directory, a global read), so it places nothing: fail
 * closed.
 * A path that begins at the home folder is left as it is for the same reason.
 */
export function placePath(
  filePath: string | undefined,
  cwd: string | undefined,
): string | undefined {
  const path = filePath?.trim();
  if (path === undefined || path.startsWith('~/')) {
    return path;
  }
  if (isAbsolute(path)) {
    return resolve(path);
  }
  return cwd === undefined || !isAbsolute(cwd) ? path : resolve(cwd, path);
}
