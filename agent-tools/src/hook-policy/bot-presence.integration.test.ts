import { describe, expect, it } from 'vitest';

import { cloneHasBot } from './bot-presence.js';
import type { RepositoryProbe } from './repository-probe.js';
import { posixPath } from './test-helpers/posix-path.js';

/** Whether the clone has a merge bot, over a literal layout: a primary checkout and a worktree of it. */

type Reading = ReturnType<RepositoryProbe['readText']>;

const GIT_ENTRIES: ReadonlyMap<string, 'directory' | 'file' | 'unknown'> = new Map([
  ['/repo', 'directory'],
  ['/lane', 'file'],
  ['/broken', 'file'],
  ['/odd', 'unknown'],
  ['/bare-lane', 'file'],
]);
const ABSENT: Reading = { kind: 'absent' };
const READINGS: ReadonlyMap<string, Reading> = new Map([
  ['/lane/.git', textOf('gitdir: /repo/.git/worktrees/lane\n')],
  ['/repo/.git/worktrees/lane/commondir', textOf('../..\n')],
  ['/broken/.git', textOf('nothing git writes')],
  ['/bare-lane/.git', textOf('gitdir: /store.git/worktrees/lane\n')],
  ['/store.git/worktrees/lane/commondir', textOf('../..\n')],
]);

function textOf(text: string): Reading {
  return { kind: 'text', text };
}

function probeWith(present: readonly string[]): RepositoryProbe {
  return {
    gitEntry: (directory) => GIT_ENTRIES.get(posixPath(directory)) ?? 'absent',
    readText: (filePath) => READINGS.get(posixPath(filePath)) ?? ABSENT,
    entryExists: (filePath) => present.includes(posixPath(filePath)),
    realPath: (filePath) => filePath,
    sharedFile: () => false,
    identity: (directory) => directory,
    searchableDirectory: () => true,
  };
}

describe('cloneHasBot', () => {
  it.each(['/repo', '/lane'])('finds the config at the primary checkout from %s', (root) => {
    expect(cloneHasBot(root, probeWith(['/repo/.github/merge-bot.json']))).toBe(true);
  });

  it.each(['/repo', '/lane'])('reads its absence there as no bot, from %s', (root) => {
    expect(cloneHasBot(root, probeWith(['/lane/.github/merge-bot.json']))).toBe(false);
  });

  it.each(['/broken', '/odd', '/nowhere', '/bare-lane'])(
    'takes a clone whose primary checkout cannot be found, %s, to have one',
    (root) => {
      expect(cloneHasBot(root, probeWith([]))).toBe(true);
    },
  );
});
