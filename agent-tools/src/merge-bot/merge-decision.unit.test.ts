import { describe, expect, it } from 'vitest';

import { NO_CONTENT } from '../pr-watch/content-binding.js';
import { composeReading } from '../pr-watch/state-compose.js';
import { PR_VERDICT_STATES, type PrStateReading, type PrVerdict } from '../pr-watch/state-types.js';
import { computePrVerdict } from '../pr-watch/states.js';
import {
  decideMergeAction,
  type MergeDecision,
  verdictAwaitsSettlement,
} from './merge-decision.js';
import { noReviewObstacle } from './merge-no-review.js';
import { SETTLED_HEAD_OID, settledReading } from './test-helpers/pr-state-reading.js';

/**
 * The verdict→action mapping is the heart of `merge-bot merge`: it acts on
 * SETTLE-READY, and on a green pull request nobody has reviewed when the
 * caller gives its reason for no review; every other outcome is a typed
 * refusal carrying the verdict's own evidence. The estate's never-squash ruling and the
 * tip-consistency guarantee are pinned here as behaviour, not prose.
 */

const SETTLE_READY: PrVerdict = {
  state: 'SETTLE-READY',
  evidence: ['every expected reviewer leg settled; no requested review unfinished'],
};

/** Green on everything but the review: nobody has reviewed and nobody is asked to. */
const NO_REVIEW: PrVerdict = {
  state: 'SILENT-WAIT-NO-REVIEWER',
  evidence: ['no review: nobody has reviewed any commit of this pull request'],
};

/** What stands in the way of a merge with no review, as the caller words it. */
const REVIEWER_EXISTS = 'a reviewer exists (a-review-bot)';

const baseInput = {
  verdict: SETTLE_READY,
  allowMergeCommit: true,
  noReviewReason: undefined,
  noReviewObstacle: REVIEWER_EXISTS,
} as const;

describe('decideMergeAction', () => {
  it('merges a settled verdict when merge commits are allowed, told no reviewer', () => {
    const decision = decideMergeAction(baseInput);

    expect(decision).toEqual({ kind: 'merge', withoutReview: false });
  });

  it('merges a green pull request nobody has reviewed when a reason for no review is given', () => {
    const decision = decideMergeAction({
      ...baseInput,
      verdict: NO_REVIEW,
      noReviewReason: 'Records only: a date in one plan.',
      noReviewObstacle: undefined,
    });

    expect(decision).toEqual({
      kind: 'merge',
      withoutReview: true,
      reason: 'Records only: a date in one plan.',
    });
  });

  it('refuses a pull request nobody has reviewed when no reason is given', () => {
    const decision = decideMergeAction({
      ...baseInput,
      verdict: NO_REVIEW,
      noReviewObstacle: undefined,
    });

    expect(decision).toMatchObject({ kind: 'refuse', awaitsSettlement: false });
  });

  it('refuses a reason when something stands in its way, and says what: a review exists or can be on its way', () => {
    const decision = decideMergeAction({
      ...baseInput,
      verdict: NO_REVIEW,
      noReviewReason: 'a reason',
    });

    expect(decision).toStrictEqual({
      kind: 'refuse',
      reason: `verdict SILENT-WAIT-NO-REVIEWER — the reason given cannot stand in for a review: ${REVIEWER_EXISTS}`,
      awaitsSettlement: false,
    });
  });

  it('says what stood in a reason’s way under any verdict: a reason is never set aside without a word', () => {
    const decision = decideMergeAction({
      ...baseInput,
      verdict: { state: 'SETTLED-NO-REVIEW', evidence: [] },
      noReviewReason: 'a reason',
    });

    expect(decision).toMatchObject({
      kind: 'refuse',
      reason: `verdict SETTLED-NO-REVIEW — the reason given cannot stand in for a review: ${REVIEWER_EXISTS}`,
    });
  });

  it('refuses the same verdict with no reason given in the verdict’s own words', () => {
    const decision = decideMergeAction({ ...baseInput, verdict: NO_REVIEW });

    expect(decision).toStrictEqual({
      kind: 'refuse',
      reason: 'verdict SILENT-WAIT-NO-REVIEWER — only SETTLE-READY merges',
      awaitsSettlement: false,
    });
  });

  it('reads a reviewed, settled pull request as reviewed even when a reason is given', () => {
    const decision = decideMergeAction({ ...baseInput, noReviewReason: 'not needed' });

    expect(decision).toEqual({ kind: 'merge', withoutReview: false });
  });

  it.each(
    PR_VERDICT_STATES.filter(
      (state) =>
        state !== 'SETTLE-READY' && state !== 'MERGED' && state !== 'SILENT-WAIT-NO-REVIEWER',
    ),
  )('opens nothing but the missing review: %s still refuses with a reason given', (state) => {
    const decision = decideMergeAction({
      ...baseInput,
      verdict: { state, evidence: [] },
      noReviewReason: 'a reason',
      noReviewObstacle: undefined,
    });

    expect(decision).toStrictEqual({
      kind: 'refuse',
      reason: `verdict ${state} — only SETTLE-READY merges`,
      awaitsSettlement: verdictAwaitsSettlement(state),
    });
  });

  it('keeps the never-squash gate on a merge without review', () => {
    const decision = decideMergeAction({
      verdict: NO_REVIEW,
      allowMergeCommit: false,
      noReviewReason: 'a reason',
      noReviewObstacle: undefined,
    });

    expect(decision).toMatchObject({ kind: 'refuse', awaitsSettlement: false });
    expect(JSON.stringify(decision)).toContain('merge commits');
  });

  it.each(PR_VERDICT_STATES.filter((state) => state !== 'SETTLE-READY' && state !== 'MERGED'))(
    'refuses %s with the verdict state alone as the reason',
    (state) => {
      const decision = decideMergeAction({ ...baseInput, verdict: { state, evidence: [] } });

      expect(decision).toStrictEqual({
        kind: 'refuse',
        reason: `verdict ${state} — only SETTLE-READY merges`,
        awaitsSettlement: verdictAwaitsSettlement(state),
      });
    },
  );

  it('refuses an already-merged PR — another actor merging is never this invocation merging', () => {
    const merged: PrVerdict = { state: 'MERGED', evidence: ['PR is merged'] };

    const decision = decideMergeAction({ ...baseInput, verdict: merged });

    expect(decision).toMatchObject({ kind: 'refuse', awaitsSettlement: false });
    expect(JSON.stringify(decision)).toContain('MERGED');
    expect(JSON.stringify(decision)).toContain('another');
  });

  it('refuses when repo settings no longer allow merge commits, never falling back to squash', () => {
    const decision = decideMergeAction({ ...baseInput, allowMergeCommit: false });

    expect(decision).toMatchObject({ kind: 'refuse', awaitsSettlement: false });
    expect(JSON.stringify(decision)).toContain('merge commits');
    expect(JSON.stringify(decision)).not.toContain('squash instead');
  });
});

/** The door's decision on a reading, with the caller's reason for no review given. */
function decideWithReason(reading: PrStateReading): {
  readonly verdict: PrVerdict['state'];
  readonly decision: MergeDecision;
} {
  const verdict = computePrVerdict(reading);
  return {
    verdict: verdict.state,
    decision: decideMergeAction({
      verdict,
      allowMergeCommit: true,
      noReviewReason: 'Records only: one date in one plan.',
      noReviewObstacle: noReviewObstacle(reading),
    }),
  };
}

describe('no merge while a requested review is unfinished', () => {
  it('refuses while a round asked of a bot is unanswered', () => {
    const outcome = decideWithReason(
      settledReading({
        author: 'a-person',
        expectedReviewers: ['chatgpt-codex-connector'],
        reviews: [],
        roundRequests: [{ reviewer: 'chatgpt-codex-connector', at: '2026-08-06T08:30:00Z' }],
      }),
    );

    expect(outcome.verdict).toBe('WAITING-REVIEW-REQUESTED');
    expect(outcome.decision).toMatchObject({ kind: 'refuse', awaitsSettlement: true });
  });

  it('refuses while a review requested of a person is unfinished', () => {
    const outcome = decideWithReason(
      settledReading({
        author: 'a-person',
        expectedReviewers: ['a-colleague'],
        reviews: [],
        reviewRequests: ['a-colleague'],
      }),
    );

    expect(outcome.verdict).toBe('WAITING-REVIEW-REQUESTED');
    expect(outcome.decision).toMatchObject({ kind: 'refuse', awaitsSettlement: true });
  });

  it('merges once the request of a person is answered by their approval with no body', () => {
    const outcome = decideWithReason(
      settledReading({
        author: 'a-person',
        expectedReviewers: ['a-colleague'],
        reviews: [
          {
            author: 'a-colleague',
            state: 'APPROVED',
            body: '',
            commitOid: SETTLED_HEAD_OID,
            submittedAt: '2026-08-06T08:40:00Z',
          },
        ],
        roundRequests: [{ reviewer: 'a-colleague', at: '2026-08-06T08:30:00Z', person: true }],
      }),
    );

    expect(outcome.verdict).toBe('SETTLE-READY');
    expect(outcome.decision).toEqual({ kind: 'merge', withoutReview: false });
  });

  it('refuses while a review requested of a team is pending', () => {
    const outcome = decideWithReason(
      settledReading({
        author: 'a-person',
        expectedReviewers: [],
        reviews: [],
        teamRequests: ['platform-team'],
      }),
    );

    expect(outcome.verdict).toBe('WAITING-REVIEW-REQUESTED');
    expect(outcome.decision).toMatchObject({ kind: 'refuse', awaitsSettlement: true });
  });

  it('a code-owner request holds nothing', () => {
    // GitHub asked the owner because the code-owners file names them; the
    // seat asked nobody, so nothing is requested and the reason stands in.
    const green = settledReading({ author: 'a-person', reviews: [] });
    const reading = composeReading({
      view: { ...green, reviewRequests: ['the-owner'], teamRequests: [] },
      comments: [],
      commits: [SETTLED_HEAD_OID],
      requests: [{ reviewer: 'the-owner', at: '2026-08-06T08:01:00Z', person: true }],
      codeOwnerRequests: ['the-owner'],
      reviewThreads: green.reviewThreads,
      reviews: [],
      viewer: 'the-owner',
      dismissals: [],
      reviewRuns: green.reviewRuns,
      reviewConfiguration: green.reviewConfiguration,
      readContent: () => NO_CONTENT,
      localReviewAccount: null,
    });

    const outcome = decideWithReason(reading);

    expect(outcome.verdict).toBe('SILENT-WAIT-NO-REVIEWER');
    expect(computePrVerdict(reading).evidence.join('\n')).toContain('request set aside: the-owner');
    expect(outcome.decision).toEqual({
      kind: 'merge',
      withoutReview: true,
      reason: 'Records only: one date in one plan.',
    });
  });

  it('a review a seat asked of a code owner, by removing the request and requesting again, holds', () => {
    // GitHub keeps one pending request per reviewer, marked a code owner's;
    // a request that follows a removal of the owner is the seat's, a round
    // that holds until the owner answers.
    const green = settledReading({ author: 'a-person', reviews: [] });
    const reading = composeReading({
      view: { ...green, reviewRequests: ['the-owner'], teamRequests: [] },
      comments: [],
      commits: [SETTLED_HEAD_OID],
      requests: [
        { reviewer: 'the-owner', at: '2026-08-06T08:20:00Z', person: true, afterRemoval: true },
      ],
      codeOwnerRequests: ['the-owner'],
      reviewThreads: green.reviewThreads,
      reviews: [],
      viewer: 'the-owner',
      dismissals: [],
      reviewRuns: green.reviewRuns,
      reviewConfiguration: green.reviewConfiguration,
      readContent: () => NO_CONTENT,
      localReviewAccount: null,
    });

    const outcome = decideWithReason(reading);

    expect(outcome.decision.kind).toBe('refuse');
  });

  it('refuses while a review run is live', () => {
    const outcome = decideWithReason(
      settledReading({
        author: 'a-person',
        expectedReviewers: [],
        reviews: [],
        reviewRuns: {
          kind: 'read',
          runs: [
            { id: 'r1', name: 'review', createdAt: '2026-08-06T08:59:00Z', completedAt: null },
          ],
        },
      }),
    );

    expect(outcome.verdict).toBe('WAITING-REVIEW-RUN-LIVE');
    expect(outcome.decision).toMatchObject({ kind: 'refuse', awaitsSettlement: true });
    expect(JSON.stringify(outcome.decision)).toContain('cannot stand in for a review');
  });
});

describe('verdictAwaitsSettlement', () => {
  // The CLOSED partition of the verdict set: exactly three verdicts resolve
  // by waiting (checks finishing, a live review run completing, a requested
  // review landing). Everything else needs an operator act or is terminal,
  // so polling on it would burn the budget silently. The `satisfies` record
  // is the compile-time anchor: a verdict state added later fails TYPE-CHECK
  // here until it is deliberately classified (test-review D-1 cure — the
  // earlier includes() form defaulted BOTH sides to false for a new state).
  const CLASSIFICATION = {
    'SETTLE-READY': false,
    DRAFT: false,
    'WAITING-REVIEW-RUN-LIVE': true,
    'WAITING-REVIEW-REQUESTED': true,
    'SILENT-WAIT-NO-REVIEWER': false,
    'CHECKS-RUNNING': true,
    'CHECKS-RED': false,
    'THREADS-OPEN': false,
    'BEHIND-BASE': false,
    'ARMED-BEHIND-RED': false,
    'QUOTA-SKIPPED': false,
    'SETTLED-NO-REVIEW': false,
    // A change request, a reviewer's or a local review's, ends by an act, never by time.
    'CHANGES-REQUESTED': false,
    // A refused near-miss resolves by an operator act (a re-request), never by time.
    'UNCLASSIFIED-EVIDENCE': false,
    MERGED: false,
    CLOSED: false,
    'CONFLICT-DIRTY': false,
  } satisfies Record<PrVerdict['state'], boolean>;

  it.each(PR_VERDICT_STATES)('classifies %s deliberately', (state) => {
    expect(verdictAwaitsSettlement(state)).toBe(CLASSIFICATION[state]);
  });
});
