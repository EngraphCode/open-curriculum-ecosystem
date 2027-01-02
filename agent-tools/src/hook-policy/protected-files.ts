/**
 * Whether a file is one that no subagent changes: the policy's list, read from
 * the top of the checkout that holds the file, in the primary checkout and in
 * every worktree of this repository.
 *
 * @remarks
 * A path is judged as it is written and where it really lies, links followed,
 * and without regard to letter case; for a removal the last link is not
 * followed, since the link itself is what goes. A file in another repository, or in none,
 * is not on the list. Where the checkout cannot be told (a relative path with no
 * folder to place it, a `.git` entry that cannot be read), a path is held when
 * any part of it reads as an entry of the list; a written path whose real place
 * cannot be told is held, whatever its name.
 * The disk is read through the {@link RepositoryProbe} seam, and no process is
 * started.
 *
 * @packageDocumentation
 */

import { basename, dirname, isAbsolute, join, normalize, relative } from 'node:path';

import { withSlashes } from '../core/path-separators.js';
import { listAgainst, unplacedName, type ProtectedFinding } from './protected-list.js';
import { climb, repositoryIdentity } from './repository-identity.js';
import { diskRepositoryProbe, type RepositoryProbe } from './repository-probe.js';

/** What a call does at a path. */
type FileAct =
  /** It writes the file there, through a link. */
  | 'write'
  /** The same, by a redirect, `tee` or `cp`; a link that leads nowhere is judged by its own name. */
  | 'overwrite'
  /** It deletes or moves what stands there, a link itself included, and a folder with all it holds. */
  | 'remove'
  /** It puts another file in the place of what stands there. */
  | 'replace';

/** A path, placed where it can be, and what a call does there. */
export interface ActAt {
  readonly path: string;
  readonly act: FileAct;
}

/**
 * What the list holds against an act at a path, or `undefined` when it holds nothing.
 *
 * @param filePath - The path the act names, placed where it can be.
 * @param paths - The list: files and folders, from the top of a checkout.
 */
export type FindProtected = (
  filePath: string,
  paths: readonly string[],
  act: FileAct,
) => ProtectedFinding | undefined;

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

/** The nearest directory with a `.git` entry, a path itself or above it; `null` where there is none up to the root. */
function checkoutOf(path: string, probe: RepositoryProbe): string | null | undefined {
  const found = climb(path, (at) => {
    if (probe.gitEntry(at) !== 'absent') {
      return { top: at };
    }
    return dirname(at) === at ? { top: null } : undefined;
  });
  return found?.top;
}

/** What the list holds against an act, for the repository that `repoRoot` is in. */
export function protectedFileTest(
  repoRoot: string,
  probe: RepositoryProbe = diskRepositoryProbe,
): FindProtected {
  // One call can name many paths of one checkout, whose repository is read once.
  const repositories = new Map<string, string | undefined>();
  const repositoryAt = (top: string): string | undefined => {
    if (!repositories.has(top)) {
      repositories.set(top, repositoryIdentity(join(top, '.git'), probe));
    }
    return repositories.get(top);
  };

  const inCheckout = (path: string, top: string | undefined, paths: readonly string[]) => {
    const own = repositoryAt(repoRoot);
    const holder = top === undefined ? undefined : repositoryAt(top);
    if (top === undefined || holder === undefined || own === undefined) {
      return unplacedName(path, paths);
    }
    return holder === own ? listAgainst(withSlashes(relative(top, path)), paths) : undefined;
  };

  const at = (path: string, paths: readonly string[], act: FileAct) => {
    const top = checkoutOf(path, probe);
    const found = top === null ? undefined : inCheckout(path, top, paths);
    return found?.kind === 'held' && act !== 'remove' ? undefined : found;
  };

  // Only a write goes through a link; the others act on the link where it stands.
  const whereLinksLead = (filePath: string, paths: readonly string[], act: FileAct) => {
    if (act === 'write' || act === 'overwrite') {
      const real = realPathOf(filePath, probe);
      if (real !== undefined) {
        return at(real, paths, act);
      }
      return act === 'write' ? { kind: 'unplaced' as const, name: basename(filePath) } : undefined;
    }
    const folder = realPathOf(dirname(filePath), probe);
    return folder === undefined ? undefined : at(join(folder, basename(filePath)), paths, act);
  };

  return (filePath, paths, act) =>
    isAbsolute(filePath)
      ? (at(filePath, paths, act) ?? whereLinksLead(filePath, paths, act))
      : unplacedName(normalize(filePath), paths);
}
