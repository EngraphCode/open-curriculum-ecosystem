import { describe, expect, it } from 'vitest';

import { syntheticPatchId } from './content-fixture.js';
import type { LocalReview, LocalReviewReading, RefusedLocalReview } from './local-reviews.js';
import { computePrVerdict } from './states.js';
import { COPILOT, LATE_NOW, OLD_TIP, settledReading, TIP } from './state-reading-fixture.js';
import type { PrStateReading, PrVerdict } from './state-types.js';

/**
 * The `pr state` verdict over a pull request's local reviews: each test
 * states the reading (who reviewed on GitHub, the local reviews the tool's
 * account posted, the run surface) and the verdict it must give.
 */

/** Just after the fixture's checks went green: inside any quiet window. */
const SOON = '2026-07-21T12:01:00Z';

function localReview(overrides: Partial<LocalReview> = {}): LocalReview {
  return {
    id: 'IC_local',
    reviewer: 'code-expert',
    verdict: 'APPROVED',
    commitOid: TIP,
    reportedAt: '2026-07-21T12:00:30Z',
    ...overrides,
  };
}

function locals(
  reviews: readonly LocalReview[],
  refused: LocalReviewReading['refused'] = [],
  dropped: LocalReviewReading['dropped'] = [],
): LocalReviewReading {
  return { account: 'el-graphael', reviews, refused, dropped };
}

/** No reviewer on GitHub: none requested, asked, commenting or reviewing. */
function unreviewed(overrides: Partial<PrStateReading> = {}): PrStateReading {
  return settledReading({ expectedReviewers: [], reviews: [], ...overrides });
}

describe('computePrVerdict over local reviews', () => {
  it('settles a pull request no one on GitHub reviews on a local review bound to the head, with no quiet window', () => {
    const verdict = computePrVerdict(unreviewed({ localReviews: locals([localReview()]) }), SOON);

    expect(verdict.state).toBe('SETTLE-READY');
    expect(verdict.evidence[0]).toContain('local review leg bound to the head');
    expect(verdict.evidence).toContain(
      'local review by code-expert: APPROVED on aaaaaaaaaaaa (comment IC_local)',
    );
  });

  it('settles on a local review of an earlier commit with the same content', () => {
    const verdict = computePrVerdict(
      unreviewed({
        localReviews: locals([localReview({ commitOid: OLD_TIP })]),
        content: {
          kind: 'read',
          head: syntheticPatchId('1'),
          reviewed: [{ oid: OLD_TIP, content: { kind: 'id', id: syntheticPatchId('1') } }],
        },
      }),
      SOON,
    );

    expect(verdict.state).toBe('SETTLE-READY');
  });

  it('does not settle on a local review a push has unbound', () => {
    const verdict = computePrVerdict(
      unreviewed({ localReviews: locals([localReview({ commitOid: OLD_TIP })]) }),
      SOON,
    );

    expect(verdict.state).toBe('SILENT-WAIT-NO-REVIEWER');
  });

  it('waits for a live review run before settling on a local review', () => {
    const verdict = computePrVerdict(
      unreviewed({
        localReviews: locals([localReview()]),
        reviewRuns: {
          kind: 'read',
          runs: [
            {
              id: 'run-1',
              name: 'Copilot review',
              createdAt: '2026-07-21T12:00:40Z',
              completedAt: null,
            },
          ],
        },
      }),
      SOON,
    );

    expect(verdict.state).toBe('WAITING-REVIEW-RUN-LIVE');
  });

  it.each<[string, PrStateReading['reviewRuns']]>([
    ['unavailable', { kind: 'unavailable', reason: 'gh agent-task is not installed' }],
    ['truncated', { kind: 'read', runs: [], truncated: true }],
  ])('does not settle on a local review while the run surface is %s', (_how, reviewRuns) => {
    const verdict = computePrVerdict(
      unreviewed({ localReviews: locals([localReview()]), reviewRuns }),
      SOON,
    );

    expect(verdict.state).toBe('SILENT-WAIT-RUNS-UNREADABLE');
  });

  it('keeps the quiet window where a reviewer on GitHub has reviewed', () => {
    const verdict = computePrVerdict(
      settledReading({ localReviews: locals([localReview()]) }),
      '2026-07-21T12:06:00Z',
    );

    expect(verdict.state).toBe('SETTLING-QUIET-WINDOW');
  });

  it.each([
    ['no one on GitHub reviews', unreviewed],
    ['a settled round on GitHub', settledReading],
  ])('blocks on a bound local review that requests changes, with %s', (_who, base) => {
    const verdict = computePrVerdict(
      base({ localReviews: locals([localReview({ verdict: 'CHANGES REQUESTED' })]) }),
      LATE_NOW,
    );

    expect(verdict.state).toBe('CHANGES-REQUESTED');
    expect(verdict.evidence[0]).toBe(
      'local review by code-expert: CHANGES REQUESTED on aaaaaaaaaaaa (comment IC_local) — the latest by code-expert bound to the head',
    );
  });

  it('lets a reviewer that requested changes and then approved the same head settle it', () => {
    const verdict = computePrVerdict(
      unreviewed({
        localReviews: locals([
          localReview({ id: 'IC_1', verdict: 'CHANGES REQUESTED' }),
          localReview({ id: 'IC_2', reportedAt: '2026-07-21T12:00:45Z' }),
        ]),
      }),
      SOON,
    );

    expect(verdict.state).toBe('SETTLE-READY');
    expect(verdict.evidence).toContain(
      'local review by code-expert: APPROVED on aaaaaaaaaaaa (comment IC_2)',
    );
  });

  it.each<[string, readonly LocalReview[]]>([
    [
      'one reviewer requests changes and another approves',
      [
        localReview({ id: 'IC_1', verdict: 'CHANGES REQUESTED' }),
        localReview({
          id: 'IC_2',
          reviewer: 'security-expert',
          reportedAt: '2026-07-21T12:00:45Z',
        }),
      ],
    ],
    [
      'a reviewer approves and then requests changes',
      [
        localReview({ id: 'IC_2' }),
        localReview({
          id: 'IC_1',
          verdict: 'CHANGES REQUESTED',
          reportedAt: '2026-07-21T12:00:45Z',
        }),
      ],
    ],
    [
      'a reviewer approves and requests changes at the same time',
      [localReview({ id: 'IC_1', verdict: 'CHANGES REQUESTED' }), localReview({ id: 'IC_2' })],
    ],
  ])('blocks when %s', (_case, reviews) => {
    const verdict = computePrVerdict(unreviewed({ localReviews: locals(reviews) }), SOON);

    expect(verdict.state).toBe('CHANGES-REQUESTED');
    expect(verdict.evidence[0]).toBe(
      'local review by code-expert: CHANGES REQUESTED on aaaaaaaaaaaa (comment IC_1) — the latest by code-expert bound to the head',
    );
  });

  it('does not block on a change request a push has unbound', () => {
    const verdict = computePrVerdict(
      settledReading({
        localReviews: locals([localReview({ verdict: 'CHANGES REQUESTED', commitOid: OLD_TIP })]),
      }),
      LATE_NOW,
    );

    expect(verdict.state).toBe('SETTLE-READY');
  });

  it("quotes a refused local review by the tool's account and decides on it", () => {
    const refused: RefusedLocalReview = {
      id: 'IC_edited',
      reportedAt: '2026-07-21T12:30:00Z',
      precondition: 'edited after it was posted',
      quote: '**Reviewer:** `code-expert`',
    };
    const verdict = computePrVerdict(
      settledReading({ localReviews: locals([localReview()], [refused]) }),
      LATE_NOW,
    );

    expect(verdict.state).toBe('UNCLASSIFIED-EVIDENCE');
    expect(verdict.evidence[0]).toBe(
      "local review comment IC_edited by the merge tool's account refused: edited after it was posted (**Reviewer:** `code-expert`) — a local review of the head posted after it answers it",
    );
  });

  it.each<[string, RefusedLocalReview['precondition']]>([
    ['an edited review', 'edited after it was posted'],
    ['a minimised review', 'minimised (hidden) on the pull request'],
  ])('settles on a local review of the head posted after %s', (_case, precondition) => {
    const refused: RefusedLocalReview = {
      id: 'IC_old',
      reportedAt: '2026-07-21T12:00:10Z',
      precondition,
      quote: '**Reviewer:** `code-expert`',
    };
    const verdict = computePrVerdict(
      unreviewed({ localReviews: locals([localReview()], [refused]) }),
      SOON,
    );

    expect(verdict.state).toBe('SETTLE-READY');
  });

  it.each([
    ['no one on GitHub reviews', unreviewed, 'SILENT-WAIT-NO-REVIEWER'],
    ['a settled round on GitHub', settledReading, 'SETTLE-READY'],
  ])(
    'reads a local review of a commit a rewritten history dropped as unbound, with %s',
    (_who, base, state) => {
      const dropped = localReview({ verdict: 'CHANGES REQUESTED', commitOid: 'd'.repeat(40) });
      const verdict = computePrVerdict(base({ localReviews: locals([], [], [dropped]) }), LATE_NOW);

      expect(verdict.state).toBe(state);
    },
  );

  it.each<[string, Partial<PrStateReading>, PrVerdict['state']]>([
    [
      'a bot with a pending request',
      { expectedReviewers: [COPILOT], reviewRequests: [COPILOT] },
      'SILENT-WAIT-RUN-DEAD',
    ],
    [
      'a bot asked for a round',
      {
        expectedReviewers: [COPILOT],
        roundRequests: [{ reviewer: COPILOT, at: '2026-07-21T12:00:20Z' }],
      },
      'SILENT-WAIT-NO-REVIEWER',
    ],
    [
      'a connector that has commented',
      { expectedReviewers: ['chatgpt-codex-connector'] },
      'SILENT-WAIT-NO-REVIEWER',
    ],
  ])('does not settle on a local review alone where there is %s', (_who, shown, state) => {
    const verdict = computePrVerdict(
      unreviewed({ localReviews: locals([localReview()]), ...shown }),
      SOON,
    );

    expect(verdict.state).toBe(state);
  });

  it('does not settle over a review on GitHub the reviewer set leaves out', () => {
    const verdict = computePrVerdict(
      unreviewed({
        localReviews: locals([localReview()]),
        reviews: [
          {
            author: 'a-person',
            state: 'CHANGES_REQUESTED',
            body: '',
            commitOid: TIP,
            submittedAt: '2026-07-21T12:00:50Z',
          },
        ],
      }),
      SOON,
    );

    expect(verdict.state).toBe('UNCLASSIFIED-EVIDENCE');
    expect(verdict.evidence[0]).toContain('by a-person');
  });

  it('says, where the reading knows no bot identity, that it reads no local review', () => {
    const verdict = computePrVerdict(unreviewed(), SOON);

    expect(verdict.state).toBe('SILENT-WAIT-NO-REVIEWER');
    expect(verdict.evidence[0]).toContain('post a local review of the head');
    expect(verdict.evidence[1]).toBe(
      'local reviews are not read here (no bot identity is known to this reading); merge-bot merge reads them',
    );
  });

  it('reads the expected reviewers as before when the reading holds no local review', () => {
    expect(computePrVerdict(settledReading(), LATE_NOW).state).toBe('SETTLE-READY');
    expect(computePrVerdict(unreviewed(), LATE_NOW).state).toBe('SILENT-WAIT-NO-REVIEWER');
    expect(settledReading().expectedReviewers).toStrictEqual([COPILOT]);
  });
});
