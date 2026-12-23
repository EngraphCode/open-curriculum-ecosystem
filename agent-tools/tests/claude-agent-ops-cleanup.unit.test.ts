import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import {
  cleanUpAgentWorktrees,
  createAgentWorktrees,
  type AgentWorktrees,
} from '../src/bin/claude-agent-ops-cleanup';

/** Two unchanged worktrees, and a remover that adds to `removed` what it is told to remove. */
function unchangedWorktrees(removed: string[]): AgentWorktrees {
  return {
    names: ['agent-a', 'agent-b'],
    readChanges: () => ok([]),
    remove: (name) => {
      removed.push(name);
      return ok(undefined);
    },
    prune: () => ok(undefined),
  };
}

describe('cleanUpAgentWorktrees', () => {
  it('names what it would remove, and removes nothing, when removal is not asked for', () => {
    const removed: string[] = [];

    const report = cleanUpAgentWorktrees(unchangedWorktrees(removed), { remove: false });

    expect(removed).toEqual([]);
    expect(report.failed).toBe(false);
    expect(report.lines).toContain('WOULD REMOVE agent-a');
    expect(report.lines).toContain('WOULD REMOVE agent-b');
  });

  it('leaves the records of missing worktrees alone when removal is not asked for', () => {
    const pruned: string[] = [];

    cleanUpAgentWorktrees(
      {
        ...unchangedWorktrees([]),
        prune: () => {
          pruned.push('records');
          return ok(undefined);
        },
      },
      { remove: false },
    );

    expect(pruned).toEqual([]);
  });

  it('removes the unchanged worktrees when removal is asked for', () => {
    const removed: string[] = [];

    const report = cleanUpAgentWorktrees(unchangedWorktrees(removed), { remove: true });

    expect(removed).toEqual(['agent-a', 'agent-b']);
    expect(report.failed).toBe(false);
  });

  it('keeps a worktree that has changes', () => {
    const removed: string[] = [];

    const report = cleanUpAgentWorktrees(
      { ...unchangedWorktrees(removed), readChanges: () => ok(['?? notes.md']) },
      { remove: true },
    );

    expect(removed).toEqual([]);
    expect(report.lines).toContain('KEEP agent-a (has changes)');
  });

  it.each([{ remove: false }, { remove: true }])(
    'keeps a worktree whose state cannot be read, and gives the reason ($remove)',
    (options) => {
      const removed: string[] = [];

      const report = cleanUpAgentWorktrees(
        {
          ...unchangedWorktrees(removed),
          readChanges: () => err(new Error('index file corrupt')),
        },
        options,
      );

      expect(removed).toEqual([]);
      expect(report.lines).toContain('KEEP agent-a (state not read: index file corrupt)');
    },
  );

  it('reports a refused removal with its reason, and fails', () => {
    const report = cleanUpAgentWorktrees(
      { ...unchangedWorktrees([]), remove: () => err(new Error('worktree is locked')) },
      { remove: true },
    );

    expect(report.failed).toBe(true);
    expect(report.lines).toContain('FAIL agent-a (worktree is locked)');
  });
});

describe('createAgentWorktrees', () => {
  const location = { root: '/repo', names: ['agent-a'] };

  it('does not read a failed git command as a worktree without changes', () => {
    const worktrees = createAgentWorktrees({
      ...location,
      runGit: () => err(new Error('fatal: not a git repository')),
    });

    expect(worktrees.readChanges('agent-a')).toMatchObject({ ok: false });
  });

  it('does not answer for a folder that is inside another checkout', () => {
    const worktrees = createAgentWorktrees({
      ...location,
      runGit: () => ok('.claude/worktrees/agent-a/\n'),
    });

    expect(worktrees.readChanges('agent-a')).toMatchObject({ ok: false });
  });

  it('reads no output from git as no changes', () => {
    const worktrees = createAgentWorktrees({ ...location, runGit: () => ok('') });

    expect(worktrees.readChanges('agent-a')).toEqual(ok([]));
  });
});
