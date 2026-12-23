import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { judgeChanges } from '../src/bin/claude-agent-ops-cleanup';

/** What git answers at the top of a worktree, where the prefix is empty. */
const atWorktreeRoot = ok('\n');

describe('judgeChanges', () => {
  it('reads no output from git as no changes', () => {
    expect(judgeChanges(atWorktreeRoot, ok(''))).toEqual(ok([]));
  });

  it('gives each change that git names', () => {
    expect(judgeChanges(atWorktreeRoot, ok(' M a.ts\n?? notes.md\n'))).toEqual(
      ok([' M a.ts', '?? notes.md']),
    );
  });

  it('does not read a failed status as no changes', () => {
    const failed = err(new Error('index file corrupt'));

    expect(judgeChanges(atWorktreeRoot, failed)).toEqual(failed);
  });

  it('does not answer for a folder that git cannot place', () => {
    const failed = err(new Error('fatal: not a git repository'));

    expect(judgeChanges(failed, ok(''))).toEqual(failed);
  });

  it('does not answer for a folder that is inside another checkout', () => {
    expect(judgeChanges(ok('.claude/worktrees/agent-a/\n'), ok(''))).toMatchObject({ ok: false });
  });
});
