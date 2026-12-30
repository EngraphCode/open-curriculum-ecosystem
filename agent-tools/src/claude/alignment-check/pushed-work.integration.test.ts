import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { lookAtPushedWork, type PushedLook, type PushedWork } from './pushed-work.js';

const CLONE = '/project/tools';
const PROJECT = {
  records: CLONE,
  clones: [{ fullName: 'someone/tools', folder: CLONE, elsewhere: new Set<string>() }],
};

const BEFORE = '2000-01-01T09:00:00Z';
const LAST_LOOK = '2000-01-01T10:00:00Z';
const SINCE = '2000-01-01T10:30:00Z';

const OPEN = {
  state: 'OPEN',
  mergedAt: null,
  closedAt: null,
  updatedAt: SINCE,
  headRefName: 'feat/one',
  isCrossRepository: false,
  mergeCommit: null,
};

/** Look at a repository with these pull requests. */
async function look(requests: readonly object[]): Promise<PushedWork | undefined> {
  const { repositories } = await lookAtPushedWork(PROJECT, new Date(LAST_LOOK), {
    cwd: CLONE,
    environment: {},
    changedAt: () => undefined,
    now: () => new Date('2000-01-01T11:00:00Z'),
    endsAt: new Date('2000-01-01T11:04:00Z'),
    run: ({ command }) => Promise.resolve(ok(command === 'gh' ? JSON.stringify(requests) : '')),
  });
  return repositories[0];
}

/** Look at a repository with these branches and pull requests, where `feat/one` is directed elsewhere. */
function lookBeside(branches: string, requests: readonly object[] = []): Promise<PushedLook> {
  const clones = PROJECT.clones.map((clone) => ({ ...clone, elsewhere: new Set(['feat/one']) }));
  return lookAtPushedWork({ ...PROJECT, clones }, new Date(LAST_LOOK), {
    cwd: CLONE,
    environment: {},
    changedAt: () => undefined,
    now: () => new Date('2000-01-01T11:00:00Z'),
    endsAt: new Date('2000-01-01T11:04:00Z'),
    run: ({ command }) =>
      Promise.resolve(ok(command === 'gh' ? JSON.stringify(requests) : branches)),
  });
}

describe('a branch that is directed elsewhere', () => {
  const other = `${BEFORE} 1111 origin/feat/one-more\n`;

  it('is left out, moves nothing when it is pushed, and takes no other branch with it', async () => {
    const before = await lookBeside(`${BEFORE} 2222 origin/feat/one\n${other}`);
    const after = await lookBeside(`${SINCE} 3333 origin/feat/one\n${other}`);
    expect(after.repositories[0]?.newestBranches).toStrictEqual([other.trim()]);
    expect(after.branches).toBe(before.branches);
  });

  it('takes its open pull request with it, and leaves one of a fork with the same branch name', async () => {
    const fork = { ...OPEN, isCrossRepository: true };
    const { repositories } = await lookBeside(other, [OPEN, fork]);
    expect(repositories[0]?.pullRequestsChanged).toStrictEqual([fork]);
    expect(repositories[0]?.mergedElsewhere).toStrictEqual([]);
  });

  it('gives of a merged pull request the id of its merge commit alone', async () => {
    const merged = { ...OPEN, state: 'MERGED', mergedAt: SINCE, closedAt: SINCE };
    const { repositories } = await lookBeside(other, [{ ...merged, mergeCommit: { oid: '4444' } }]);
    expect(repositories[0]).toMatchObject({ pullRequestsChanged: [], mergedElsewhere: ['4444'] });
  });
});

describe('the pull requests that a check is shown', () => {
  it.each([
    ['is open and changed', OPEN],
    ['merged', { ...OPEN, state: 'MERGED', mergedAt: SINCE, closedAt: SINCE }],
    [
      'merged at the very time of it',
      { ...OPEN, state: 'MERGED', mergedAt: LAST_LOOK, closedAt: LAST_LOOK },
    ],
    ['was closed', { ...OPEN, state: 'CLOSED', closedAt: SINCE }],
    ['was opened again, and had been closed before', { ...OPEN, closedAt: BEFORE }],
  ])('hold one that since the last look %s', async (_case, request) => {
    expect((await look([request]))?.pullRequestsChanged).toStrictEqual([request]);
  });

  it.each([
    ['merged', { ...OPEN, state: 'MERGED', mergedAt: BEFORE, closedAt: BEFORE }],
    ['was closed', { ...OPEN, state: 'CLOSED', closedAt: BEFORE }],
  ])(
    'leave out one that %s before the last look, and of which only a small thing changed since, such as its branch deleted',
    async (_case, request) => {
      expect(await look([request])).toMatchObject({ pullRequestsChanged: [], notSeen: [] });
    },
  );

  it('are said not to be all where the list was full, also of ones that are left out', async () => {
    const merged = { ...OPEN, state: 'MERGED', mergedAt: BEFORE, closedAt: BEFORE };
    const work = await look(Array.from({ length: 50 }, () => merged));
    expect(work?.pullRequestsChanged).toStrictEqual([]);
    expect(work?.notSeen.join()).toContain('fifty');
  });
});
