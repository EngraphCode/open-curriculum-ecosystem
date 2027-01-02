import { assert, describe, expect, it } from 'vitest';

import {
  decideRetirement,
  pullRequestChange,
  type RetireDecision,
  type RetirePlan,
  type RetireReadings,
} from './retire-decision.js';
import type { HeadPullRequest, PullRequestReadings } from './retire-proof.js';
import { noPullRequests } from './test-helpers/retire-pull-requests-double.js';

/**
 * The retire decision where pull requests decide: which one proves a tip,
 * which forbid any delete, when a citation is asked for, and what a second
 * reading may not have changed.
 */

const TIP = 'a'.repeat(40);
const OTHER = 'b'.repeat(40);
const BASE = { name: 'main', sha: '1'.repeat(40) };
const CITED = 'the comment that closed it';
const off = (sha: string) => ({ sha, onBase: false });
const on = (sha: string) => ({ sha, onBase: true });

const readings = (
  tips: Partial<Pick<RetireReadings, 'local' | 'tracking' | 'remote'>>,
): RetireReadings => ({
  branch: 'feat/x',
  base: BASE,
  local: undefined,
  tracking: undefined,
  remote: undefined,
  inUseBy: [],
  caseCollisions: [],
  symbolic: [],
  ...tips,
});

/** Closed without a merge from the bot's own repository, its head kept at TIP, unless told. */
const pull = (number: number, fields: Partial<HeadPullRequest> = {}): HeadPullRequest => ({
  number,
  state: 'CLOSED',
  base: 'main',
  headRepository: 'same',
  keptHead: TIP,
  ...fields,
});

const pulls = (
  heads: readonly HeadPullRequest[],
  fields: Partial<PullRequestReadings> = {},
): PullRequestReadings => ({ ...noPullRequests(BASE), heads, ...fields });

const reasonOf = (decision: RetireDecision): string =>
  decision.kind === 'refused' ? decision.reason : `(not refused: ${decision.kind})`;

function planOf(decision: RetireDecision): RetirePlan {
  assert(decision.kind === 'plan', `planned, not ${JSON.stringify(decision)}`);
  return decision.plan;
}

const closed = { kind: 'pull-request', number: 7, state: 'closed', base: 'main' };

describe('a tip that a finished pull request keeps', () => {
  it('is proven by a merge into the default branch, with no citation', () => {
    const plan = planOf(
      decideRetirement(readings({ remote: off(TIP) }), pulls([pull(7, { state: 'MERGED' })])),
    );

    expect(plan.remote?.expectedSha).toBe(TIP);
    expect(plan.remote?.proof).toEqual({ ...closed, state: 'merged' });
  });

  it.each([
    { what: 'closed without a merge', head: pull(7) },
    { what: 'merged into another base', head: pull(7, { state: 'MERGED', base: 'epic' }) },
  ])('needs a citation for the remote branch when it was $what', ({ head }) => {
    const remote = readings({ remote: off(TIP) });
    const reason = reasonOf(decideRetirement(remote, pulls([head])));

    expect(reason).toContain('--abandoned-by');
    expect(reason).toContain('#7');
    expect(planOf(decideRetirement(remote, pulls([head]), CITED)).abandonedBy).toBe(CITED);
  });

  it('needs no citation for a purely local delete, nor when the remote tip is on the default', () => {
    const local = planOf(decideRetirement(readings({ local: off(TIP) }), pulls([pull(7)])));
    const both = readings({ local: off(TIP), remote: on(OTHER) });

    expect(local.local?.proof).toEqual(closed);
    expect(planOf(decideRetirement(both, pulls([pull(7)]))).remote?.proof).toEqual({
      kind: 'ancestor',
    });
  });

  it('rests on the proof that asks least when several keep the same tip', () => {
    const heads = [
      pull(7),
      pull(8, { state: 'MERGED', base: 'epic' }),
      pull(9, { state: 'MERGED' }),
    ];

    expect(
      planOf(decideRetirement(readings({ remote: off(TIP) }), pulls(heads))).remote?.proof,
    ).toEqual({ ...closed, number: 9, state: 'merged' });
  });

  it('proves each tip by itself: local at one head, remote at another', () => {
    const heads = [pull(7), pull(8, { keptHead: OTHER, state: 'MERGED' })];
    const both = readings({ local: off(TIP), remote: off(OTHER) });
    const plan = planOf(decideRetirement(both, pulls(heads)));

    expect(plan.local?.proof).toEqual(closed);
    expect(plan.remote?.proof).toEqual({ ...closed, number: 8, state: 'merged' });
  });

  it.each([
    { what: 'keeps another head', head: pull(7, { keptHead: OTHER }) },
    { what: 'had its ref unread', head: pull(7, { keptHead: undefined }) },
    { what: 'came from a fork', head: pull(7, { headRepository: 'other' }) },
    { what: 'came from an unnamed repository', head: pull(7, { headRepository: 'unknown' }) },
  ])('is not proven by one that $what, cited or not', ({ head }) => {
    const decision = decideRetirement(readings({ remote: off(TIP) }), pulls([head]), CITED);

    expect(reasonOf(decision)).toContain(TIP);
  });

  it('refuses when only one of two tips is proven', () => {
    const both = readings({ local: off(OTHER), remote: off(TIP) });

    expect(reasonOf(decideRetirement(both, pulls([pull(7)]), CITED))).toContain(OTHER);
  });
});

/** What forbids a delete, with the pull request or the name the refusal must give. */
const FORBIDDING = [
  { what: 'open from the branch', now: pulls([pull(7), pull(12, { state: 'OPEN' })]), says: '#12' },
  {
    what: 'open from a repository GitHub does not name',
    now: pulls([pull(7), pull(12, { state: 'OPEN', headRepository: 'unknown' })]),
    says: '#12',
  },
  { what: 'open into the branch', now: pulls([pull(7)], { openInto: [12] }), says: '#12' },
  {
    what: 'open in the parent repository from the branch',
    now: pulls([pull(7)], { parentHeads: [{ number: 12, headRepository: 'same' }] }),
    says: '#12 of the parent',
  },
  {
    what: 'open in the parent repository from one GitHub does not name',
    now: pulls([pull(7)], { parentHeads: [{ number: 12, headRepository: 'unknown' }] }),
    says: '#12 of the parent',
  },
  {
    what: 'under another default',
    now: pulls([pull(7)], { defaultBranch: { ...BASE, name: 'trunk' } }),
    says: 'trunk',
  },
  {
    what: 'under a default that moved',
    now: pulls([pull(7)], { defaultBranch: { ...BASE, sha: OTHER } }),
    says: OTHER,
  },
  { what: 'under no default', now: pulls([pull(7)], { defaultBranch: undefined }), says: 'main' },
] as const;

describe('a pull request that forbids a delete', () => {
  it.each(FORBIDDING)(
    'refuses when one is $what, for a merged local branch too',
    ({ now, says }) => {
      expect(reasonOf(decideRetirement(readings({ local: on(TIP) }), now))).toContain(says);
      expect(reasonOf(decideRetirement(readings({ remote: off(TIP) }), now, CITED))).toContain(
        says,
      );
    },
  );

  it('leaves alone a branch whose name an open pull request of a fork uses', () => {
    const fork = pull(12, { state: 'OPEN', headRepository: 'other' });

    const parentHeads = [{ number: 13, headRepository: 'other' }] as const;
    const now = pulls([fork], { parentHeads });

    expect(decideRetirement(readings({ remote: on(TIP) }), now).kind).toBe('plan');
  });
});

describe('pullRequestChange, just before the delete', () => {
  const plan = planOf(decideRetirement(readings({ remote: off(TIP) }), pulls([pull(7)]), CITED));

  it('finds none when the pull requests read as they did', () => {
    expect(pullRequestChange(plan, BASE, pulls([pull(7)]))).toBeUndefined();
  });

  it.each(FORBIDDING)('stops when one is now $what', ({ now, says }) => {
    expect(pullRequestChange(plan, BASE, now)).toContain(says);
  });

  it.each([
    { what: 'was reopened', now: [pull(7, { state: 'OPEN' })] },
    { what: 'keeps another head', now: [pull(7, { keptHead: OTHER })] },
    { what: 'reads as merged', now: [pull(7, { state: 'MERGED' })] },
    { what: 'has another base', now: [pull(7, { base: 'epic' })] },
    { what: 'is gone, though another keeps the tip', now: [pull(8)] },
  ])('stops when the one a tip rests on $what', ({ now }) => {
    expect(pullRequestChange(plan, BASE, pulls(now))).toContain('#7');
  });

  it('holds a plan that rests on ancestry whatever finished pull requests say', () => {
    const merged = planOf(decideRetirement(readings({ local: on(TIP) }), pulls([])));

    expect(pullRequestChange(merged, BASE, pulls([pull(7, { keptHead: OTHER })]))).toBeUndefined();
  });
});
