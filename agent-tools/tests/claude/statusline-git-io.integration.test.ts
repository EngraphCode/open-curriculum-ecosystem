/**
 * The arguments the statusline gives git. Every git call the statusline makes
 * goes through {@link spawnGit}, so one call stands for them all. No git runs:
 * the injected runner answers with the arguments it was given.
 */
import { describe, expect, it } from 'vitest';

import { spawnGit } from '../../src/claude/statusline-git-io';

describe('spawnGit', () => {
  it('tells git, before the subcommand, to take no optional lock', () => {
    const exit = spawnGit('checkout', ['status', '--porcelain'], (_command, args) => ({
      status: 0,
      stdout: args.join(' '),
      stderr: '',
    }));

    expect(exit.stdout).toBe('--no-optional-locks -C checkout status --porcelain');
  });
});
