import { join } from 'node:path';

import { z } from 'zod';

import { primaryCheckoutAt } from './primary-checkout.js';
import { climb } from './repository-identity.js';
import { repositoryNamed } from './repository-name.js';
import { diskRepositoryProbe, type RepositoryProbe } from './repository-probe.js';
import { parseJsonTextResult } from '../core/json.js';

/**
 * The repositories that this clone closes for writes. The list is the clone's
 * own: an untracked file at its primary checkout, which every worktree of it
 * shares. A clone with no such file closes none.
 *
 * @packageDocumentation
 */

/** The file, from the top of the primary checkout. */
export const CLOSED_REPOSITORIES_FILE = '.github/closed-repositories.json';

const ClosedRepositoriesSchema = z.strictObject({
  repositories: z
    .array(z.string().regex(/^[\w-]+\/[\w.-]+$/u))
    .readonly()
    .optional(),
});

/** What the guard asks about the repositories closed for writes; the disk is read at the first question. */
export interface ClosedRepositories {
  /** Their names, as `repositoryNamed` gives them; `unreadable` where the file is there and cannot be used. */
  readonly names: () => ReadonlySet<string> | 'unreadable';
  /** Whether the clone that holds a folder has a remote for one of them. */
  readonly hasRemoteIn: (folder: string | undefined) => boolean;
}

function readNames(repoRoot: string, probe: RepositoryProbe): ReadonlySet<string> | 'unreadable' {
  const primary = primaryCheckoutAt(repoRoot, probe);
  if (primary === undefined) {
    // A folder that is no clone has no list; a clone whose primary checkout cannot be told may have one.
    return probe.gitEntry(repoRoot) === 'absent' ? new Set() : 'unreadable';
  }
  const file = probe.readText(join(primary, CLOSED_REPOSITORIES_FILE));
  if (file.kind !== 'text') {
    return file.kind === 'absent' ? new Set() : 'unreadable';
  }
  const json = parseJsonTextResult(file.text, CLOSED_REPOSITORIES_FILE);
  const parsed = ClosedRepositoriesSchema.safeParse(json.ok ? json.value : undefined);
  return parsed.success
    ? new Set((parsed.data.repositories ?? []).map(repositoryNamed))
    : 'unreadable';
}

/** The addresses of the remotes that a git config file gives. */
function remoteAddresses(config: string): readonly string[] {
  const addresses: string[] = [];
  let inRemote = false;
  for (const line of config.split('\n').map((given) => given.trim())) {
    inRemote = line.startsWith('[') ? /^\[remote /iu.test(line) : inRemote;
    const [key = '', address = ''] = line.split('=');
    if (inRemote && key.trim().toLowerCase() === 'url') {
      addresses.push(address.trim());
    }
  }
  return addresses;
}

/** The repositories that the remotes of the clone holding a folder name, by its config file. */
function remotesOf(folder: string, probe: RepositoryProbe): readonly string[] {
  const top = climb(folder, (at) => (probe.gitEntry(at) === 'absent' ? undefined : at));
  const primary = top === undefined ? undefined : primaryCheckoutAt(top, probe);
  if (primary === undefined) {
    return [];
  }
  const config = probe.readText(join(primary, '.git', 'config'));
  return config.kind === 'text' ? remoteAddresses(config.text).map(repositoryNamed) : [];
}

/** The repositories that the clone holding `repoRoot` closes for writes. */
export function closedRepositoriesOf(
  repoRoot: string,
  probe: RepositoryProbe = diskRepositoryProbe,
): ClosedRepositories {
  let read: ReturnType<typeof readNames> | undefined;
  const names = () => (read ??= readNames(repoRoot, probe));
  const known = new Map<string, boolean>();
  const namesOneIn = (folder: string): boolean => {
    const closed = names();
    return (
      closed !== 'unreadable' &&
      closed.size > 0 &&
      remotesOf(folder, probe).some((name) => closed.has(name))
    );
  };
  return {
    names,
    hasRemoteIn: (folder) => {
      if (folder === undefined) {
        return false;
      }
      const has = known.get(folder) ?? namesOneIn(folder);
      known.set(folder, has);
      return has;
    },
  };
}
