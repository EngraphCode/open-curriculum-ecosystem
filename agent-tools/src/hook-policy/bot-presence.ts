import { join } from 'node:path';

import { primaryCheckoutAt } from './primary-checkout.js';
import { diskRepositoryProbe, type RepositoryProbe } from './repository-probe.js';
import { MERGE_BOT_CONFIG_RELATIVE_PATH } from '../merge-bot/repo-config.js';

/**
 * Whether this clone has a bot identity for its GitHub writes: its merge-bot
 * config is in place. The config sits at the clone's primary checkout, which
 * every worktree of it shares, and only its presence is read, never its text.
 *
 * @packageDocumentation
 */

/**
 * Whether the clone holding `repoRoot` has a merge bot. Only a primary checkout
 * that is found and holds no config reads as a clone without one: any unknown
 * reads as a clone that has one, so the guard keeps refusing.
 */
export function cloneHasBot(
  repoRoot: string,
  probe: RepositoryProbe = diskRepositoryProbe,
): boolean {
  const primary = primaryCheckoutAt(repoRoot, probe);
  return primary === undefined || probe.entryExists(join(primary, MERGE_BOT_CONFIG_RELATIVE_PATH));
}
