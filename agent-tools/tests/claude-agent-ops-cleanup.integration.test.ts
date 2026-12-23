import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import {
  cleanUpAgentWorktrees,
  createAgentWorktrees,
  type AgentWorktrees,
} from '../src/bin/claude-agent-ops-cleanup';

/** Two worktrees with no change, and a remover that adds to `removed` what it is told to remove. */
function cleanWorktrees(removed: string[]): AgentWorktrees {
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

/** A line that holds every one of `parts`. */
function lineWith(...parts: readonly string[]): unknown {
  return expect.arrayContaining([expect.stringMatching(new RegExp(parts.join('.*'), 'u'))]);
}

describe('cleanUpAgentWorktrees', () => {
  it('names what it would remove, and removes nothing, when removal is not asked for', () => {
    const removed: string[] = [];

    const report = cleanUpAgentWorktrees(cleanWorktrees(removed), { remove: false });

    expect(removed).toEqual([]);
    expect(report.failed).toBe(false);
    expect(report.lines).toEqual(lineWith('agent-a'));
    expect(report.lines).toEqual(lineWith('agent-b'));
  });

  it('leaves the records of missing worktrees alone when removal is not asked for', () => {
    const pruned: string[] = [];

    cleanUpAgentWorktrees(
      {
        ...cleanWorktrees([]),
        prune: () => {
          pruned.push('records');
          return ok(undefined);
        },
      },
      { remove: false },
    );

    expect(pruned).toEqual([]);
  });

  it('removes the clean worktrees, and names them, when removal is asked for', () => {
    const removed: string[] = [];

    const report = cleanUpAgentWorktrees(cleanWorktrees(removed), { remove: true });

    expect(removed).toEqual(['agent-a', 'agent-b']);
    expect(report.failed).toBe(false);
    expect(report.lines).toEqual(lineWith('agent-a'));
    expect(report.lines).toEqual(lineWith('agent-b'));
  });

  it('removes a clean worktree and keeps a changed one beside it', () => {
    const removed: string[] = [];
    const changedFiles = ['agent-a/notes.md'];

    const report = cleanUpAgentWorktrees(
      {
        ...cleanWorktrees(removed),
        // As git does, answers with the changed files of the worktree it is asked about.
        readChanges: (name) => ok(changedFiles.filter((file) => file.startsWith(`${name}/`))),
      },
      { remove: true },
    );

    expect(removed).toEqual(['agent-b']);
    expect(report.failed).toBe(false);
    expect(report.lines).toEqual(lineWith('agent-a'));
  });

  it.each([{ remove: false }, { remove: true }])(
    'keeps a worktree whose state cannot be read, and gives the reason ($remove)',
    (options) => {
      const removed: string[] = [];

      const report = cleanUpAgentWorktrees(
        { ...cleanWorktrees(removed), readChanges: () => err(new Error('index file corrupt')) },
        options,
      );

      expect(removed).toEqual([]);
      expect(report.lines).toEqual(lineWith('agent-a', 'index file corrupt'));
    },
  );

  it('reports a refused removal with its reason, and fails', () => {
    const report = cleanUpAgentWorktrees(
      { ...cleanWorktrees([]), remove: () => err(new Error('worktree is locked')) },
      { remove: true },
    );

    expect(report.failed).toBe(true);
    expect(report.lines).toEqual(lineWith('agent-a', 'worktree is locked'));
  });

  it('reports a failed prune with its reason, and fails', () => {
    const report = cleanUpAgentWorktrees(
      { ...cleanWorktrees([]), prune: () => err(new Error('records are read-only')) },
      { remove: true },
    );

    expect(report.failed).toBe(true);
    expect(report.lines).toEqual(lineWith('records are read-only'));
  });
});

describe('createAgentWorktrees', () => {
  const failure = err(new Error('git could not start'));
  const worktrees = createAgentWorktrees({
    root: '/repo',
    names: ['agent-a'],
    runGit: () => failure,
  });

  it('gives a failed removal as a failure', () => {
    expect(worktrees.remove('agent-a')).toEqual(failure);
  });

  it('gives a failed prune as a failure', () => {
    expect(worktrees.prune()).toEqual(failure);
  });

  it('gives a worktree that git cannot read as a failure', () => {
    expect(worktrees.readChanges('agent-a')).toEqual(failure);
  });
});
