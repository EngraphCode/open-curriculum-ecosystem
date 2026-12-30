import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { lookAtPushedWork, type PushedWork } from './pushed-work.js';

const CLONE = '/project/tools';
const PROJECT = { records: CLONE, clones: [{ fullName: 'someone/tools', folder: CLONE }] };

const BEFORE = '2000-01-01T09:00:00Z';
const LAST_LOOK = '2000-01-01T10:00:00Z';
const SINCE = '2000-01-01T10:30:00Z';

const OPEN = { state: 'OPEN', mergedAt: null, closedAt: null, updatedAt: SINCE };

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
