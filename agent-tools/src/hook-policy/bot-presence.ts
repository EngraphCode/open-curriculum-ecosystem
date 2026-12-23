import { basename, dirname, join } from 'node:path';

import { gitDirectoriesAt } from './repository-identity.js';
import { diskRepositoryProbe, type RepositoryProbe } from './repository-probe.js';
import { MERGE_BOT_CONFIG_RELATIVE_PATH } from '../merge-bot/repo-config.js';

/**
 * Whether this clone has a bot identity for its GitHub writes: its merge-bot
 * config is in place. The config sits at the clone's primary checkout, which
 * every worktree of it shares, and only its presence is read, never its text.
 *
 * @packageDocumentation
 */

/** The clone's primary checkout: the directory that holds its common `.git`; `undefined` where that cannot be read. */
function primaryCheckout(repoRoot: string, probe: RepositoryProbe): string | undefined {
  const entry = probe.gitEntry(repoRoot);
  if (entry !== 'directory' && entry !== 'file') {
    return undefined;
  }
  const { common } = gitDirectoriesAt(repoRoot, entry, probe);
  return common !== undefined && basename(common) === '.git' ? dirname(common) : undefined;
}

/**
 * Whether the clone holding `repoRoot` has a merge bot. Only a primary checkout
 * that is found and holds no config reads as a clone without one: any unknown
 * reads as a clone that has one, so the guard keeps refusing.
 */
export function cloneHasBot(
  repoRoot: string,
  probe: RepositoryProbe = diskRepositoryProbe,
): boolean {
  const primary = primaryCheckout(repoRoot, probe);
  return primary === undefined || probe.entryExists(join(primary, MERGE_BOT_CONFIG_RELATIVE_PATH));
}
