import { closedRepositoriesOf } from '../closed-repositories.js';
import { findBlockedPattern } from '../blocked-patterns.js';
import type { CommandPlace } from '../primary-branch-switch.js';
import type { RepositoryProbe } from '../repository-probe.js';
import { posixPath } from './posix-path.js';

/**
 * A literal layout for the tests of repositories closed for writes: the clone
 * `/repo` and a linked worktree of it, `/lane`, whose one remote is its own; and
 * the clone `/fork`, which has a remote for the closed repository too.
 */

type Reading = ReturnType<RepositoryProbe['readText']>;

/** Where the list stands. */
const LIST = /^\/(?:repo|fork)\/\.github\/closed-repositories\.json$/u;

/** A list that closes one repository. */
export const ONE_CLOSED = '{ "repositories": ["Up/Stream"] }';

const GIT_ENTRIES: ReadonlyMap<string, 'directory' | 'file' | 'unknown'> = new Map([
  ['/repo', 'directory'],
  ['/lane', 'file'],
  ['/fork', 'directory'],
  ['/odd', 'unknown'],
]);

const TEXTS: ReadonlyMap<string, string> = new Map([
  ['/lane/.git', 'gitdir: /repo/.git/worktrees/lane\n'],
  ['/repo/.git/worktrees/lane/commondir', '../..\n'],
  [
    '/repo/.git/config',
    '[core]\n\tbare = false\n[remote "origin"]\n\turl = https://github.com/own/fork.git\n[branch "up/stream"]\n\tremote = origin\n',
  ],
  [
    '/fork/.git/config',
    '[remote "origin"]\n\turl = https://github.com/own/fork.git\n[remote "upstream"]\n\turl = git@github.com:up/stream.git\n\tfetch = +refs/heads/*:refs/remotes/upstream/*\n',
  ],
]);

/** The layout, with this list in `/repo` and in `/fork`: its text, or `absent` or `unreadable`. */
export function layoutWith(list: string): RepositoryProbe {
  const listed: Reading =
    list === 'absent' || list === 'unreadable' ? { kind: list } : { kind: 'text', text: list };
  return {
    gitEntry: (directory) => GIT_ENTRIES.get(posixPath(directory)) ?? 'absent',
    readText: (filePath) => {
      const path = posixPath(filePath);
      const text = TEXTS.get(path);
      if (LIST.test(path)) {
        return listed;
      }
      return text === undefined ? { kind: 'absent' } : { kind: 'text', text };
    },
    entryExists: () => false,
    realPath: (filePath) => filePath,
    sharedFile: () => false,
    identity: () => null,
    searchableDirectory: () => true,
  };
}

/** The place of a command run in a session of the checkout `root`, whose clone has this list. */
export function placeWith(list: string, root = '/repo'): CommandPlace {
  return {
    folder: root,
    primary: { holds: () => false, defaultBranch: () => 'main' },
    closed: closedRepositoriesOf(root, layoutWith(list)),
  };
}

const ENTRY = { pattern: 'gh <write to a closed repository>', match: 'gh-closed-write' } as const;

/** Whether the kind alone refuses a command in a session of `root`, with one repository closed. */
export function isRefusedAsClosed(command: string, root?: string): boolean {
  return findBlockedPattern(command, [ENTRY], undefined, placeWith(ONE_CLOSED, root)) !== null;
}
