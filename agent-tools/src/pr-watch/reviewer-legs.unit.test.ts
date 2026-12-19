import { describe, expect, it } from 'vitest';

import { mostBlockingLeg } from './most-blocking-leg.js';
import { computeReviewerLegs } from './reviewer-legs.js';
import type { RoundRequest } from './round-requests.js';
import type { NamedCheck } from './state-types.js';
import { base, OLD, review, T0 } from './test-helpers/reviewer-leg-fixtures.js';

/**
 * Per-(reviewer, tip) leg computation per the pr-lifecycle SKILL's review-round
 * state machine item 3: SATISFIED / SKIPPED (quota marker, or unanswered) /
 * OWED, evaluated against the FULL review harvest (never the per-author
 * latestReviews pointer, which can move backwards when an older-tip job
 * completes late). A leg is OWED only while a review requested of its
 * reviewer is unfinished, as the pull request shows it.
 */

describe('computeReviewerLegs', () => {
  it('SATISFIED when ANY harvested review by the reviewer binds the tip', () => {
    // The backwards-pointer regression: an older-tip review submitted LATER
    // must not hide the earlier current-tip review (SKILL item 3).
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer'],
      reviews: [
        review({ submittedAt: '2026-07-21T12:01:00Z' }),
        review({ commitOid: OLD, submittedAt: '2026-07-21T12:05:00Z' }),
      ],
      reviewRequests: [],
    });
    expect(legs).toEqual([
      {
        reviewer: 'copilot-pull-request-reviewer',
        state: 'SATISFIED',
        detail: 'substantive review binds current tip',
      },
    ]);
  });

  it('a tip-bound QUOTA bounce settles the leg as SKIPPED (owner ruling 2026-07-21), never SATISFIED', () => {
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['claude'],
      reviews: [
        review({
          author: 'claude',
          body: '⚠️ **Code review skipped** — overage spend limit reached.',
        }),
      ],
      reviewRequests: [],
    });
    expect(legs[0]).toMatchObject({ reviewer: 'claude', state: 'SKIPPED', skipReason: 'quota' });
    expect(legs[0]?.detail).toContain('quota');
  });

  it('an OLD-tip quota marker is no quota skip of the current tip (unscoped-marker discipline)', () => {
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['claude'],
      reviews: [
        review({
          author: 'claude',
          commitOid: OLD,
          body: 'Code review skipped — quota.',
        }),
      ],
      reviewRequests: [],
    });
    expect(legs[0]).toMatchObject({ state: 'SKIPPED', skipReason: 'unanswered' });
  });

  it('evaluates each expected reviewer independently (the collapsed-legs regression)', () => {
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer', 'claude'],
      reviews: [review({})],
      reviewRequests: ['claude'],
    });
    expect(legs.map((leg) => `${leg.reviewer}:${leg.state}`)).toEqual([
      'copilot-pull-request-reviewer:SATISFIED',
      'claude:OWED',
    ]);
  });
});

describe('mostBlockingLeg', () => {
  const owedClaude = { reviewer: 'claude', state: 'OWED' as const, detail: '' };

  it('a requested review with no run seen outranks another reviewer’s live run (per-reviewer, not PR-wide)', () => {
    const verdict = mostBlockingLeg({
      legs: [{ reviewer: 'copilot-pull-request-reviewer', state: 'OWED', detail: '' }, owedClaude],
      liveRunReviewers: ['copilot-pull-request-reviewer'],
    });
    expect(verdict).toMatchObject({ kind: 'WAITING-REVIEW-REQUESTED', reviewer: 'claude' });
  });

  it('an owed leg whose reviewer has a live run reads WAITING-REVIEW-RUN-LIVE', () => {
    expect(mostBlockingLeg({ legs: [owedClaude], liveRunReviewers: ['claude'] })).toMatchObject({
      kind: 'WAITING-REVIEW-RUN-LIVE',
      reviewer: 'claude',
    });
  });

  it('an owed leg with no run seen reads WAITING-REVIEW-REQUESTED', () => {
    expect(mostBlockingLeg({ legs: [owedClaude], liveRunReviewers: [] })).toMatchObject({
      kind: 'WAITING-REVIEW-REQUESTED',
      reviewer: 'claude',
    });
  });

  it('matches reviewer logins case-insensitively (GitHub logins are)', () => {
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['A-PERSON'],
      reviews: [review({ author: 'a-person' })],
      reviewRequests: [],
    });
    expect(legs[0]?.state).toBe('SATISFIED');
    expect(
      mostBlockingLeg({
        legs: [{ reviewer: 'A-PERSON', state: 'OWED', detail: '' }],
        liveRunReviewers: ['a-person'],
      }),
    ).toMatchObject({ kind: 'WAITING-REVIEW-RUN-LIVE' });
  });

  it('a PENDING (unsubmitted) review neither satisfies a leg nor answers its request', () => {
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer'],
      reviews: [review({ state: 'PENDING', submittedAt: '2026-07-21T12:30:00Z' })],
      reviewRequests: [],
      roundRequests: [{ reviewer: 'copilot-pull-request-reviewer', at: T0 }],
    });
    expect(legs[0]?.state).toBe('OWED');
  });

  it('returns settled when no leg is OWED', () => {
    expect(
      mostBlockingLeg({
        legs: [{ reviewer: 'claude', state: 'SKIPPED', skipReason: 'quota', detail: 'quota' }],
        liveRunReviewers: [],
      }),
    ).toEqual({ kind: 'settled' });
  });
});

describe('computeReviewerLegs — explicit non-quota skip markers (r5 regression)', () => {
  it('an explicit skip marker WITHOUT a scope declaration never reads SATISFIED — the leg reads unanswered', () => {
    // "Code review skipped — service unavailable" declares that NO review
    // occurred, but carries no evaluable scope (quota/billing) phrase: it is
    // not a substantive review (SATISFIED would be a lie) and not a
    // scope-declared quota skip; with no request unfinished, it reads unanswered.
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer'],
      reviews: [review({ body: 'Code review skipped — service unavailable.' })],
      reviewRequests: [],
    });
    expect(legs[0]).toMatchObject({ state: 'SKIPPED', skipReason: 'unanswered' });
  });

  it('a scope-declared quota marker still reads SKIPPED immediately, and a substantive review still wins', () => {
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer', 'claude'],
      reviews: [
        review({ body: 'Reviewed 2 of 2 files.' }),
        review({ author: 'claude', body: '⚠️ Code review skipped — overage spend limit reached.' }),
      ],
      reviewRequests: [],
    });
    expect(legs[0]?.state).toBe('SATISFIED');
    expect(legs[1]?.state).toBe('SKIPPED');
  });
});

// Replying to a review thread through the API creates a review with an EMPTY
// body under the replier's identity, so a pull request whose author has
// dispositioned findings carries tip-bound empty reviews of its own. Such a
// review says NOTHING — it is the reply's artefact, not a round — so it can
// neither satisfy a leg (SATISFIED would assert a review that never happened)
// nor answer a request. Recorded instances: #142's tip 92018c1f1 (seven
// empties beside Copilot's markers, 2026-09-12) and #147's tip 15de4bc69
// (seven, 2026-09-15). The empties are COUNTED in the detail rather than
// dropped silently: a reader must see what the instrument discarded.
describe('computeReviewerLegs — empty-bodied reviews (the thread-reply artefact)', () => {
  it('tip-bound landed reviews with EMPTY bodies alone read unanswered, never SATISFIED, and the detail counts them', () => {
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer'],
      reviews: [review({ body: '' }), review({ body: '   \n  ' })],
      reviewRequests: [],
    });
    expect(legs[0]).toMatchObject({ state: 'SKIPPED', skipReason: 'unanswered' });
    expect(legs[0]?.detail).toContain('2 tip-bound empty-bodied reviews ignored');
  });

  it('an empty-bodied review after a request does not answer it: the leg stays OWED', () => {
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer'],
      reviews: [review({ body: '', submittedAt: '2026-07-21T12:10:00Z' })],
      reviewRequests: [],
      roundRequests: [{ reviewer: 'copilot-pull-request-reviewer', at: T0 }],
    });
    expect(legs[0]?.state).toBe('OWED');
  });

  it('a substantive review beside the empties still satisfies the leg, and the detail counts them', () => {
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer'],
      reviews: [review({ body: '' }), review({ body: 'Reviewed 2 of 2 files.' })],
      reviewRequests: [],
    });
    expect(legs[0]?.state).toBe('SATISFIED');
    expect(legs[0]?.detail).toContain('1 tip-bound empty-bodied review ignored');
  });

  it('a quota marker beside an empty still skips on quota, and the detail counts the empty', () => {
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['claude'],
      reviews: [
        review({ author: 'claude', body: '' }),
        review({ author: 'claude', body: '⚠️ Code review skipped — overage spend limit reached.' }),
      ],
      reviewRequests: [],
    });
    expect(legs[0]).toMatchObject({ state: 'SKIPPED', skipReason: 'quota' });
    expect(legs[0]?.detail).toContain('1 tip-bound empty-bodied review ignored');
  });
});

describe('computeReviewerLegs — a later tip, for a reviewer whose review of an earlier commit is in', () => {
  const earlier = review({ commitOid: OLD, submittedAt: '2026-07-21T11:00:00Z' });

  it('UNOWED on a later tip once the vendor reviewed an earlier one and nothing is requested', () => {
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer'],
      reviews: [earlier],
      reviewRequests: [],
    });
    expect(legs[0]?.state).toBe('UNOWED');
    expect(mostBlockingLeg({ legs, liveRunReviewers: [] })).toEqual({ kind: 'settled' });
  });

  it('OWED while a request is outstanding on the tip: a hand-made request makes the leg owed again', () => {
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer'],
      reviews: [earlier],
      reviewRequests: ['copilot-pull-request-reviewer'],
    });
    expect(legs[0]?.state).toBe('OWED');
  });

  it('OWED while a round asked of the vendor after its standing review stands in the pull request history: the pending surface lists no bot here', () => {
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer'],
      reviews: [earlier],
      reviewRequests: [],
      roundRequests: [{ reviewer: 'copilot-pull-request-reviewer', at: '2026-07-21T11:30:00Z' }],
    });
    expect(legs[0]?.state).toBe('OWED');
  });

  it('UNOWED when the only round asked of the vendor was answered by its standing review', () => {
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer'],
      reviews: [earlier],
      reviewRequests: [],
      roundRequests: [{ reviewer: 'copilot-pull-request-reviewer', at: '2026-07-21T10:30:00Z' }],
    });
    expect(legs[0]?.state).toBe('UNOWED');
  });

  it('still owes nothing when the reviewer’s only word on the tip is an empty-bodied thread reply', () => {
    // The API creates an empty review for every thread reply; it says nothing
    // about the tip, so the earlier review stands as it would without it.
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer'],
      reviews: [earlier, review({ body: '', submittedAt: '2026-07-21T11:58:00Z' })],
      reviewRequests: [],
    });
    expect(legs[0]?.state).toBe('UNOWED');
  });

  it('holds for every reviewer: one who reviewed an earlier commit owes nothing on a later one until a round is asked', () => {
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer', 'chatgpt-codex-connector'],
      reviews: [earlier, review({ author: 'chatgpt-codex-connector', commitOid: OLD })],
      reviewRequests: [],
    });
    expect(legs.map((leg) => leg.state)).toEqual(['UNOWED', 'UNOWED']);
  });

  it('holds whatever the base branch configures: a review in progress is read from a round asked, never from the configuration', () => {
    const settled = computeReviewerLegs({
      ...base,
      expectedReviewers: ['claude'],
      reviews: [review({ author: 'claude', commitOid: OLD, submittedAt: '2026-07-21T11:00:00Z' })],
      reviewRequests: [],
    });
    expect(settled[0]?.state).toBe('UNOWED');

    const unread = computeReviewerLegs({
      ...base,
      expectedReviewers: ['claude'],
      reviews: [review({ author: 'claude', commitOid: OLD, submittedAt: '2026-07-21T11:00:00Z' })],
      reviewRequests: [],
    });
    expect(unread[0]?.state).toBe('UNOWED');

    const asked = computeReviewerLegs({
      ...base,
      expectedReviewers: ['claude'],
      reviews: [review({ author: 'claude', commitOid: OLD, submittedAt: '2026-07-21T11:00:00Z' })],
      reviewRequests: ['claude'],
    });
    expect(asked[0]?.state).toBe('OWED');
  });

  it('a failed review of this tip is never UNOWED: the leg reads unanswered, so the round is not merge-eligible', () => {
    // The seat requested a review by hand; the vendor answered on the tip with a
    // body that is neither a review nor a scope-declared skip, and the request
    // cleared when it posted.
    const bounce = review({
      body: 'Copilot encountered an error and was unable to review this pull request: service unavailable',
      submittedAt: '2026-07-21T11:55:00Z',
    });
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer'],
      reviews: [earlier, bounce],
      reviewRequests: [],
    });
    expect(legs[0]).toMatchObject({ state: 'SKIPPED', skipReason: 'unanswered' });
  });

  it.each([
    [
      'a quota bounce on the earlier tip: no review ever happened',
      review({ commitOid: OLD, body: 'Code review skipped: overage spend limit reached.' }),
    ],
    ["another author's review of the earlier tip", review({ author: 'a-person', commitOid: OLD })],
    ['an earlier review whose commit gh omitted', review({ commitOid: '' })],
    ['a PENDING draft on the earlier tip', review({ commitOid: OLD, state: 'PENDING' })],
  ])(
    'an earlier-tip body that is not a landed substantive Copilot review on a real oid never makes the leg UNOWED: %s',
    (_case, earlierBody) => {
      const legs = computeReviewerLegs({
        ...base,
        expectedReviewers: ['copilot-pull-request-reviewer'],
        reviews: [earlierBody],
        reviewRequests: [],
      });
      expect(legs[0]).toMatchObject({ state: 'SKIPPED', skipReason: 'unanswered' });
    },
  );
});

const COPILOT = 'copilot-pull-request-reviewer';
const ASKED = '2026-07-21T12:00:00Z';
const asked: readonly RoundRequest[] = [{ reviewer: COPILOT, at: ASKED }];

function copilotCheck(bucket: NamedCheck['bucket'], completedAt: string | null): NamedCheck {
  return { name: COPILOT, bucket, completedAt };
}

function legOf(overrides: Partial<Parameters<typeof computeReviewerLegs>[0]>) {
  return computeReviewerLegs({
    ...base,
    expectedReviewers: [COPILOT],
    reviews: [],
    reviewRequests: [],
    roundRequests: asked,
    ...overrides,
  })[0];
}

// A leg with no review bound to the tip is OWED while a review requested of
// its reviewer is unfinished, and reads unanswered once the pull request shows
// the request ended.
describe('computeReviewerLegs — a request ends when the pull request shows it ended', () => {
  it('OWED while requested and Copilot’s check has not yet reported on the tip', () => {
    expect(legOf({})?.state).toBe('OWED');
  });

  it('OWED while requested and Copilot’s check is queued or running on the tip', () => {
    expect(legOf({ namedChecks: [copilotCheck('pending', null)] })?.state).toBe('OWED');
  });

  it('OWED while a person’s request is pending: a person has no run, and only their review ends it', () => {
    const leg = computeReviewerLegs({
      ...base,
      expectedReviewers: ['a-person'],
      reviews: [],
      reviewRequests: ['a-person'],
      roundRequests: [{ reviewer: 'a-person', at: ASKED }],
      namedChecks: [copilotCheck('passed', '2026-07-21T12:30:00Z')],
    })[0];
    expect(leg?.state).toBe('OWED');
    expect(leg?.detail).toContain('a review requested of a-person');
  });

  it('unanswered once Copilot’s check completed after the request with no review bound to the tip', () => {
    const leg = legOf({ namedChecks: [copilotCheck('passed', '2026-07-21T12:04:00Z')] });
    expect(leg).toMatchObject({ state: 'SKIPPED', skipReason: 'unanswered' });
    expect(leg?.detail).toContain('request a review again');
  });

  it('unanswered once a vendor error review landed after the request', () => {
    const leg = legOf({
      reviews: [
        review({
          body: 'Copilot encountered an error and was unable to review this pull request.',
          submittedAt: '2026-07-21T12:03:00Z',
        }),
      ],
    });
    expect(leg).toMatchObject({ state: 'SKIPPED', skipReason: 'unanswered' });
  });

  it('unanswered once the reviewer’s usage notice landed after the request', () => {
    const leg = legOf({ notices: [{ author: COPILOT, reportedAt: '2026-07-21T12:01:00Z' }] });
    expect(leg).toMatchObject({ state: 'SKIPPED', skipReason: 'unanswered' });
  });

  it('unanswered when nothing of the reviewer is requested', () => {
    const leg = legOf({ roundRequests: [] });
    expect(leg).toMatchObject({ state: 'SKIPPED', skipReason: 'unanswered' });
    expect(leg?.detail).toContain('request a review');
  });

  it('a check that completed before the request ends nothing', () => {
    expect(legOf({ namedChecks: [copilotCheck('passed', '2026-07-21T11:59:00Z')] })?.state).toBe(
      'OWED',
    );
  });

  it('a notice that landed before the request ends nothing', () => {
    const leg = legOf({ notices: [{ author: COPILOT, reportedAt: '2026-07-21T11:59:00Z' }] });
    expect(leg?.state).toBe('OWED');
  });

  it('SATISFIED when the check completed and a substantive review binds the tip', () => {
    const leg = legOf({
      namedChecks: [copilotCheck('passed', '2026-07-21T12:04:00Z')],
      reviews: [review({ submittedAt: '2026-07-21T12:03:50Z' })],
    });
    expect(leg?.state).toBe('SATISFIED');
  });

  it('another reviewer’s check ends nothing', () => {
    const leg = legOf({
      namedChecks: [
        { name: 'CI / static-checks', bucket: 'passed', completedAt: '2026-07-21T12:04:00Z' },
      ],
    });
    expect(leg?.state).toBe('OWED');
  });

  it('a check that has passed with no completion time ends nothing', () => {
    expect(legOf({ namedChecks: [copilotCheck('passed', null)] })?.state).toBe('OWED');
  });

  it.each([
    [
      'the request',
      {
        roundRequests: [{ reviewer: COPILOT, at: 'not a time' }],
        namedChecks: [copilotCheck('passed', '2026-07-21T12:04:00Z')],
      },
    ],
    ['the notice', { notices: [{ author: COPILOT, reportedAt: 'not a time' }] }],
    [
      'the review',
      {
        reviews: [
          review({ body: 'Code review skipped — service unavailable.', submittedAt: 'not a time' }),
        ],
      },
    ],
  ])('a time that cannot be parsed on %s holds the leg OWED', (_case, overrides) => {
    expect(legOf(overrides)?.state).toBe('OWED');
  });
});

// A review or notice in the request's second answers it; a check run must
// complete after the request to end it. A request made again is unfinished
// until something after it ends it.
describe('computeReviewerLegs — the request’s own second, and a request made again', () => {
  it('a check that completed in the same second as the request does not end it', () => {
    expect(legOf({ namedChecks: [copilotCheck('passed', ASKED)] })?.state).toBe('OWED');
  });

  it('a review landed in the same second as the request answers it', () => {
    const leg = legOf({
      reviews: [review({ body: 'Code review skipped — service unavailable.', submittedAt: ASKED })],
    });
    expect(leg).toMatchObject({ state: 'SKIPPED', skipReason: 'unanswered' });
  });

  it('a review of an earlier commit landed in the same second as the request stands: the leg is not owed', () => {
    expect(legOf({ reviews: [review({ commitOid: OLD, submittedAt: ASKED })] })?.state).toBe(
      'UNOWED',
    );
  });

  it('a notice landed in the same second as the request answers it', () => {
    const leg = legOf({ notices: [{ author: COPILOT, reportedAt: ASKED }] });
    expect(leg).toMatchObject({ state: 'SKIPPED', skipReason: 'unanswered' });
  });

  it('a request made again reads OWED while the check completed between the two requests', () => {
    const leg = legOf({
      roundRequests: [
        { reviewer: COPILOT, at: ASKED },
        { reviewer: COPILOT, at: '2026-07-21T12:10:00Z' },
      ],
      namedChecks: [copilotCheck('passed', '2026-07-21T12:04:00Z')],
    });
    expect(leg?.state).toBe('OWED');
    expect(leg?.detail).toContain('2026-07-21T12:10:00Z');
  });

  it('a request made again reads unanswered once the check completed after both requests', () => {
    const leg = legOf({
      roundRequests: [
        { reviewer: COPILOT, at: ASKED },
        { reviewer: COPILOT, at: '2026-07-21T12:10:00Z' },
      ],
      namedChecks: [copilotCheck('passed', '2026-07-21T12:15:00Z')],
    });
    expect(leg).toMatchObject({ state: 'SKIPPED', skipReason: 'unanswered' });
  });
});
