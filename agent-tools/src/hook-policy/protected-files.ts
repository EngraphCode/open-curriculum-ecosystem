/**
 * Whether a file is one that no subagent changes: the policy's list, read from
 * the top of the checkout that holds the file, in the primary checkout and in
 * every worktree of this repository.
 *
 * @remarks
 * A path is judged as it is written and where it really lies, links followed,
 * and without regard to letter case. A file in another repository, or in none,
 * is not on the list. Where the checkout cannot be told (a relative path with no
 * folder to place it, a `.git` entry that cannot be read), a path is held when
 * any part of it reads as an entry of the list: fail closed for those paths only.
 * The disk is read through the {@link RepositoryProbe} seam, and no process is
 * started.
 *
 * @packageDocumentation
 */

import { dirname, isAbsolute, join, normalize, relative, sep } from 'node:path';

import { climb, repositoryIdentity } from './repository-identity.js';
import { diskRepositoryProbe, type RepositoryProbe } from './repository-probe.js';

/**
 * The name by which a file is on the list, or `undefined` when it is not.
 *
 * @param filePath - The file a change targets, placed where it can be.
 * @param paths - The list: files and folders, from the top of a checkout.
 */
export type ProtectedNameOf = (filePath: string, paths: readonly string[]) => string | undefined;

function withSlashes(path: string): string {
  return path.split(sep).join('/');
}

/** Whether a name is an entry of the list or lies in one; `anywhere` lets the entry start at any part of the name. */
function isListed(name: string, paths: readonly string[], anywhere: boolean): boolean {
  const parts = `/${name.toLowerCase()}/`;
  return paths.some((path) => {
    const entry = `/${path.toLowerCase().replace(/\/$/u, '')}/`;
    return anywhere ? parts.includes(entry) : parts.startsWith(entry);
  });
}

/** The path's own name, where any part of it reads as an entry of the list. */
function nameAnywhere(path: string, paths: readonly string[]): string | undefined {
  const name = withSlashes(path);
  return isListed(name, paths, true) ? name : undefined;
}

/** The path as it is written, and where it really lies when that is somewhere else. */
function readingsOf(filePath: string, probe: RepositoryProbe): readonly string[] {
  const real = climb(filePath, (at) => {
    const place = probe.realPath(at);
    return place === null ? undefined : join(place, relative(at, filePath));
  });
  return real === undefined || real === filePath ? [filePath] : [filePath, real];
}

/** The nearest directory above a path with a `.git` entry; `null` where there is none up to the root. */
function checkoutOf(path: string, probe: RepositoryProbe): string | null | undefined {
  const found = climb(dirname(path), (at) => {
    if (probe.gitEntry(at) !== 'absent') {
      return { top: at };
    }
    return dirname(at) === at ? { top: null } : undefined;
  });
  return found?.top;
}

/** The test for a file on the list, for the repository that `repoRoot` is in. */
export function protectedNameIn(
  repoRoot: string,
  probe: RepositoryProbe = diskRepositoryProbe,
): ProtectedNameOf {
  const repositoryAt = (top: string | undefined) =>
    top === undefined ? undefined : repositoryIdentity(join(top, '.git'), probe);

  const nameOf = (path: string, paths: readonly string[]): string | undefined => {
    const top = checkoutOf(path, probe);
    if (top === null) {
      return undefined;
    }
    const own = repositoryAt(repoRoot);
    const holder = repositoryAt(top);
    if (top === undefined || holder === undefined || own === undefined) {
      return nameAnywhere(path, paths);
    }
    const name = withSlashes(relative(top, path));
    return holder === own && isListed(name, paths, false) ? name : undefined;
  };

  return (filePath, paths) => {
    if (!isAbsolute(filePath)) {
      return nameAnywhere(normalize(filePath), paths);
    }
    return readingsOf(filePath, probe)
      .map((path) => nameOf(path, paths))
      .find((name) => name !== undefined);
  };
}
