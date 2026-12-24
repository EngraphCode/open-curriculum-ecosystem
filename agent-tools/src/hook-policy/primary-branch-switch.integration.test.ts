import { describe, expect, it } from 'vitest';

import { buildPreToolUseDenyResponse, findBlockedPattern } from './blocked-patterns.js';
import { loadBlockedPatterns } from './policy-loader.js';
import { primaryCheckoutOf } from './primary-checkout.js';
import type { RepositoryProbe } from './repository-probe.js';
import { posixPath } from './test-helpers/posix-path.js';

/**
 * The canonical policy against commands that switch the branch of the clone's
 * primary checkout, over a literal layout: the primary checkout `/repo` and a
 * link to it, a linked worktree inside it, one beside it, and another
 * repository. Every row is a string given to the matcher; none is run.
 */

const INSIDE = '/repo/.claude/worktrees/lane';
const GIT_ENTRIES: ReadonlyMap<string, 'directory' | 'file'> = new Map([
  ['/repo', 'directory'],
  [INSIDE, 'file'],
  ['/lane', 'file'],
  ['/other', 'directory'],
]);
const TEXTS: ReadonlyMap<string, string> = new Map([
  ['/lane/.git', 'gitdir: /repo/.git/worktrees/lane\n'],
  ['/repo/.git/worktrees/lane/commondir', '../..\n'],
  ['/repo/.git/refs/remotes/origin/HEAD', 'ref: refs/remotes/origin/trunk\n'],
]);
const DIRECTORIES: ReadonlySet<string> = new Set([
  ...GIT_ENTRIES.keys(),
  '/repo/.git',
  '/repo/docs',
  '/other/.git',
]);

/** Where a path of the layout is, the link to the primary checkout followed. */
const placeOf = (path: string): string => posixPath(path).replace(/^\/link(?=\/|$)/u, '/repo');

const probe: RepositoryProbe = {
  gitEntry: (directory) => GIT_ENTRIES.get(placeOf(directory)) ?? 'absent',
  readText: (filePath) => {
    const text = TEXTS.get(placeOf(filePath));
    return text === undefined ? { kind: 'absent' } : { kind: 'text', text };
  },
  identity: (directory) => (DIRECTORIES.has(placeOf(directory)) ? placeOf(directory) : null),
  entryExists: () => false,
  realPath: () => null,
  sharedFile: () => false,
  searchableDirectory: () => true,
};

/** The entry that refuses a command run in a folder, in a session whose own root is `root`. */
async function refusalOf(command: string, folder: string | undefined, root = '/repo') {
  return findBlockedPattern(command, await loadBlockedPatterns(), () => true, {
    folder,
    home: () => '/repo',
    primary: primaryCheckoutOf(root, probe),
  });
}

/** A home folder that cannot be read. */
function noHome(): string {
  throw new Error('no home folder');
}

const SWITCH = { match: 'primary-branch-switch' };

describe('canonical policy: the branch of the primary checkout', () => {
  it.each([
    'git switch topic',
    'git switch -',
    'git switch -c topic',
    'git switch -c topic origin/trunk',
    'git switch --create topic',
    'git switch -C trunk origin/trunk',
    'git switch --detach',
    'git switch --detach trunk',
    'git switch --orphan topic',
    'git switch -q topic 2>&1',
    'git switch "$branch"',
    'git checkout topic',
    'git checkout -',
    'git checkout -b topic',
    'git checkout -b topic origin/trunk',
    'git checkout -qB topic',
    'git checkout -t origin/topic',
    'git checkout --detach',
    'git checkout HEAD~1',
    'git checkout 0a1b2c3d',
    'git checkout origin/trunk',
    'git checkout a.txt',
    'git checkout "$file"',
    'gh pr checkout 12',
    'gh pr co 12',
    'gh co 12',
    'gh -R owner/name pr checkout 12 --detach',
    '/usr/bin/git switch topic',
    'git --no-pager -c core.pager=cat switch topic',
    'GIT_TRACE=1 timeout 60 git switch topic',
    'git fetch origin && git switch topic; git status',
    'if git switch topic; then ls; fi',
    '(git switch topic)',
    'cd docs && git switch topic',
    '(cd docs && ls) && git switch topic',
    'git -C docs switch topic',
  ])('refuses %s there', async (command) => {
    expect(await refusalOf(command, '/repo')).toMatchObject(SWITCH);
    expect(await refusalOf(command, INSIDE)).toBeNull();
    expect(await refusalOf(command, '/lane')).toBeNull();
    expect(await refusalOf(command, '/other')).toBeNull();
    expect(await refusalOf(command, undefined)).toBeNull();
  });

  it.each([
    'git switch trunk',
    'git checkout trunk',
    'git checkout -q trunk && git pull --ff-only',
    'git switch',
    'git switch --help',
    'git checkout -h',
    'git checkout HEAD',
    'git branch topic',
    'git worktree add --no-track .claude/worktrees/new -b topic origin/trunk',
    'git worktree add .claude/worktrees/new && git -C .claude/worktrees/new switch topic',
    'git show topic:a.txt',
    'git log switch',
    'gh pr checkout --help',
    'gh pr checkout 12 --worktree ../new',
    'gh pr checks 12',
    'gh co --help',
    'echo git switch topic',
    "git commit -m 'docs: never git switch topic here'",
    "chmod +x a.sh && git commit -m 'docs: never git switch topic here'",
    "rg 'git checkout topic' docs",
  ])('allows %s there', async (command) => {
    expect(await refusalOf(command, '/repo')).toBeNull();
  });

  it.each([
    'git -C /lane switch topic',
    'git -C .claude/worktrees/lane switch -c topic',
    'git -C .claude -C worktrees/lane checkout topic',
    'cd /lane && git switch topic',
    'cd -P /lane 2>/dev/null; git checkout -b topic',
    '(cd /lane && git switch topic)',
    'pushd /lane && gh pr checkout 12',
    'cd "$lane" && git switch topic',
    'cd ../other && git switch -c topic',
  ])('allows %s from there', async (command) => {
    expect(await refusalOf(command, '/repo')).toBeNull();
  });

  it.each([
    'git -C /repo switch topic',
    'git -C /repo/docs checkout -b topic',
    'git -C /link switch topic',
    'git -C ~ switch topic',
    'git -C "$HOME/docs" switch topic',
    'cd /repo && git switch topic',
    'cd "$lane"; cd /repo && gh pr checkout 12',
    '(cd /repo && git switch topic)',
  ])('refuses %s from anywhere: it names the primary checkout', async (command) => {
    for (const folder of [INSIDE, '/lane', '/other', undefined]) {
      expect(await refusalOf(command, folder), folder).toMatchObject(SWITCH);
      expect(await refusalOf(command, folder, '/lane'), folder).toMatchObject(SWITCH);
    }
  });

  it.each(['git -C /repo switch trunk', 'git -C /repo pull --ff-only && git switch topic'])(
    'allows %s from a worktree',
    async (command) => {
      expect(await refusalOf(command, '/lane')).toBeNull();
    },
  );

  it('reads main as the default branch where the clone does not name one', async () => {
    const unnamed = { ...probe, readText: () => ({ kind: 'absent' as const }) };
    const primary = primaryCheckoutOf('/repo', unnamed);
    const place = { folder: '/repo', home: () => '/', primary };
    const patterns = await loadBlockedPatterns();

    expect(findBlockedPattern('git switch main', patterns, undefined, place)).toBeNull();
    expect(findBlockedPattern('git switch trunk', patterns, undefined, place)).toMatchObject(
      SWITCH,
    );
  });

  it.each([
    ['git status', null],
    ['cd ~/docs && git status', null],
    ['git switch topic', SWITCH],
  ])('judges %s where the home folder cannot be read', async (command, expected) => {
    const place = { folder: '/repo', home: noHome, primary: primaryCheckoutOf('/repo', probe) };
    const entry = findBlockedPattern(command, await loadBlockedPatterns(), undefined, place);

    expect(entry?.match).toBe(expected?.match);
  });

  it('does not call the switch a destructive command, whose siblings to avoid', async () => {
    const entry = await refusalOf('git switch topic', '/repo');
    if (entry === null) {
      throw new Error('expected the canonical policy to refuse the switch');
    }
    const reason = buildPreToolUseDenyResponse(entry).hookSpecificOutput.permissionDecisionReason;

    expect(reason).not.toContain('destructive');
  });
});
