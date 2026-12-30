import { err, ok, type Result } from '@oaknational/result';
import { assert, describe, expect, it } from 'vitest';

import { decideRetirement, type RetirePlan, type RetireReadings } from './retire-decision.js';
import { executePlan } from './retire-execute.js';
import type { HeadPullRequest, PullRequestReadings } from './retire-proof.js';
import type { RetireOutcome } from './retire-report.js';
import {
  BRANCH,
  LOCAL_TIP,
  LOCAL_WORLD,
  MAIN_SHA,
  mergedLocally,
  OTHER,
  portOver,
  refRead,
  REMOTE_TIP,
  TOKEN,
} from './test-helpers/retire-cli-double.js';
import { githubAnswering, noPullRequests } from './test-helpers/retire-pull-requests-double.js';

/**
 * A plan carried out when the pull requests, read again just before the first
 * delete, no longer say what they said, or cannot be read. git and GitHub
 * would let every delete here go on, so a run that skipped that reading would
 * not end as these do.
 */

const BASE = { name: 'main', sha: MAIN_SHA };

/** Pull request 7, closed without a merge, keeping `sha`. */
const closed = (sha: string): HeadPullRequest => ({
  number: 7,
  state: 'CLOSED',
  base: 'main',
  headRepository: 'same',
  keptHead: sha,
});

const reading = (sha: string, fields: Partial<PullRequestReadings> = {}): PullRequestReadings => ({
  ...noPullRequests(BASE),
  heads: [closed(sha)],
  ...fields,
});

/** The branch with one name only, off the default, planned on pull request 7. */
function planned(name: 'local' | 'remote', sha: string): RetirePlan {
  const readings: RetireReadings = {
    ...mergedLocally(BRANCH),
    local: undefined,
    tracking: undefined,
    [name]: { sha, onBase: false },
  };
  const decision = decideRetirement(readings, reading(sha), 'the comment that closed it');
  assert(decision.kind === 'plan', `planned, not ${JSON.stringify(decision)}`);
  return decision.plan;
}

/** Carry out a plan; GitHub reads the remote branch at `remoteSha`, and the pull requests as `again`. */
function carryOut(
  plan: RetirePlan,
  again: Result<PullRequestReadings, Error>,
  remoteSha?: string,
): Promise<RetireOutcome> {
  return executePlan(
    plan,
    { branch: BRANCH, base: BASE },
    {
      git: portOver(LOCAL_WORLD),
      mintToken: () => Promise.resolve(ok(TOKEN)),
      readPullRequests: () => Promise.resolve(again),
      fetchImpl: githubAnswering(refRead(remoteSha)),
      repo: { owner: 'acme', repoName: 'widgets' },
    },
  );
}

const UNREAD = err(new Error('GitHub timed out'));
const reopened = (sha: string) =>
  ok(reading(sha, { heads: [{ ...closed(sha), state: 'OPEN' as const }] }));

describe('executePlan, a purely local delete', () => {
  const plan = planned('local', LOCAL_TIP);

  it('retires when the pull requests read as they did', async () => {
    expect(await carryOut(plan, ok(reading(LOCAL_TIP)))).toMatchObject({ kind: 'retired' });
  });

  it('fails when the pull requests cannot be read again', async () => {
    const outcome = await carryOut(plan, UNREAD);

    expect(outcome).toMatchObject({ kind: 'failed' });
    expect(JSON.stringify(outcome)).toContain('GitHub timed out');
  });

  it('refuses when a pull request from the branch is open now', async () => {
    expect(await carryOut(plan, reopened(LOCAL_TIP))).toMatchObject({ kind: 'refused' });
  });

  it('refuses when the default branch moved', async () => {
    const moved = ok(reading(LOCAL_TIP, { defaultBranch: { name: 'main', sha: OTHER } }));

    expect(await carryOut(plan, moved)).toMatchObject({ kind: 'refused' });
  });
});

describe('executePlan, a remote delete', () => {
  const plan = planned('remote', REMOTE_TIP);

  it('fails when the pull requests cannot be read again', async () => {
    const outcome = await carryOut(plan, UNREAD, REMOTE_TIP);

    expect(outcome).toMatchObject({ kind: 'failed' });
    expect(JSON.stringify(outcome)).toContain('GitHub timed out');
  });

  it.each([
    { what: 'still there', remoteSha: REMOTE_TIP },
    { what: 'gone already', remoteSha: undefined },
  ])(
    'refuses when a pull request from the branch is open now, the branch $what',
    async ({ remoteSha }) => {
      const outcome = await carryOut(plan, reopened(REMOTE_TIP), remoteSha);

      expect(outcome).toMatchObject({ kind: 'refused' });
      expect(JSON.stringify(outcome)).toContain('#7 is open from this branch');
    },
  );

  it('refuses when the pull requests are those of another repository than the delete goes to', async () => {
    const elsewhere = ok(reading(REMOTE_TIP, { repositoryId: 'R_2' }));

    const outcome = await carryOut(plan, elsewhere, REMOTE_TIP);

    expect(outcome).toMatchObject({ kind: 'refused' });
    expect(JSON.stringify(outcome)).toContain('read in another repository');
  });
});
