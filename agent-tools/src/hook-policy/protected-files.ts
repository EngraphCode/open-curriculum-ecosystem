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
 * any part of it reads as an entry of the list; a path whose real place cannot be
 * told is held, whatever its name.
 * The disk is read through the {@link RepositoryProbe} seam, and no process is
 * started.
 *
 * @packageDocumentation
 */

import { basename, dirname, isAbsolute, join, normalize, relative } from 'node:path';

import { withSlashes } from './path-scope.js';
import { climb, repositoryIdentity } from './repository-identity.js';
import { diskRepositoryProbe, type RepositoryProbe } from './repository-probe.js';

/**
 * The name by which a file is on the list, or `undefined` when it is not.
 *
 * @param filePath - The file a change targets, placed where it can be.
 * @param paths - The list: files and folders, from the top of a checkout.
 */
export type ProtectedNameOf = (filePath: string, paths: readonly string[]) => string | undefined;

/**
 * A path's name from the entry of the list that it is, or lies in; `undefined` when there is
 * none. `anywhere` lets the entry start at any part of the path, and not at its first alone.
 */
function listedName(path: string, paths: readonly string[], anywhere: boolean): string | undefined {
  const name = withSlashes(path);
  const parts = `/${name.toLowerCase()}/`;
  const start = paths
    .map((entry) => parts.indexOf(`/${entry.toLowerCase().replace(/\/$/u, '')}/`))
    .find((at) => (anywhere ? at >= 0 : at === 0));
  // Counted in whole parts: a letter's lower case can be longer than the letter.
  return start === undefined
    ? undefined
    : name
        .split('/')
        .slice(parts.slice(0, start).split('/').length - 1)
        .join('/');
}

/** Where a path really lies; `undefined` when an entry on the way has no place that can be told. */
function realPathOf(filePath: string, probe: RepositoryProbe): string | undefined {
  return climb(filePath, (at) => {
    const place = probe.realPath(at);
    if (place !== null) {
      return { real: join(place, relative(at, filePath)) };
    }
    return probe.entryExists(at) ? { real: undefined } : undefined;
  })?.real;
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
      return listedName(path, paths, true);
    }
    return holder === own ? listedName(relative(top, path), paths, false) : undefined;
  };

  return (filePath, paths) => {
    if (!isAbsolute(filePath)) {
      return listedName(normalize(filePath), paths, true);
    }
    const real = realPathOf(filePath, probe);
    return (
      nameOf(filePath, paths) ?? (real === undefined ? basename(filePath) : nameOf(real, paths))
    );
  };
}
