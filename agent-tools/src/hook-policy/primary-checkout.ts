import { basename, dirname, join } from 'node:path';

import { climb, gitDirectoriesAt } from './repository-identity.js';
import { diskRepositoryProbe, type RepositoryProbe } from './repository-probe.js';

/** The clone's primary checkout: the directory that holds its common `.git`; `undefined` where that cannot be read. */
export function primaryCheckoutAt(repoRoot: string, probe: RepositoryProbe): string | undefined {
  const entry = probe.gitEntry(repoRoot);
  if (entry !== 'directory' && entry !== 'file') {
    return undefined;
  }
  const { common } = gitDirectoriesAt(repoRoot, entry, probe);
  return common !== undefined && basename(common) === '.git' ? dirname(common) : undefined;
}

/** The clone's primary checkout, as the branch guard asks about it; the disk is read at each question. */
export interface PrimaryCheckout {
  /** Whether a folder is known to lie in the primary checkout itself, and in no worktree or repository inside it. */
  readonly holds: (folder: string | undefined) => boolean;
  /** The branch the remote names as its default; `main` where the clone does not say. */
  readonly defaultBranch: () => string;
}

/** The primary checkout of the clone that holds `repoRoot`. */
export function primaryCheckoutOf(
  repoRoot: string,
  probe: RepositoryProbe = diskRepositoryProbe,
): PrimaryCheckout {
  const gitPath = (name: string): string =>
    join(primaryCheckoutAt(repoRoot, probe) ?? repoRoot, '.git', name);
  return {
    holds: (folder) => {
      // A folder that is not there yet is one the line makes, such as a new worktree.
      if (folder === undefined || probe.identity(folder) === null) {
        return false;
      }
      const nearest = climb(folder, (at) => (probe.gitEntry(at) === 'absent' ? undefined : at));
      const own = probe.identity(gitPath(''));
      // Only a primary checkout's `.git` is a directory; a worktree's is a file, with no identity.
      return nearest !== undefined && own !== null && probe.identity(join(nearest, '.git')) === own;
    },
    defaultBranch: () => {
      const head = probe.readText(gitPath('refs/remotes/origin/HEAD'));
      const text = head.kind === 'text' ? head.text : '';
      return /^ref: refs\/remotes\/origin\/(\S+)/u.exec(text)?.[1] ?? 'main';
    },
  };
}
