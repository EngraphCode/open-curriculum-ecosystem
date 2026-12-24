import { describe, expect, it } from 'vitest';

import { syntheticPatchId } from './content-fixture.js';
import { noReviewerVerdict } from './local-review-verdict.js';
import type { LocalReview, LocalReviewReading, RefusedLocalReview } from './local-reviews.js';
import { computePrVerdict } from './states.js';
import { COPILOT, OLD_TIP, settledReading, TIP } from './state-reading-fixture.js';
import type { PrStateReading, PrVerdict } from './state-types.js';

/**
 * The `pr state` verdict over a pull request's local reviews: each test
 * states the reading (who reviewed on GitHub, the local reviews the tool's
 * account posted, the run surface) and the verdict it must give.
 */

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

/**
 * No reviewer on GitHub: none requested, asked, commenting or reviewing, and
 * no automatic reviewer configured on the base branch.
 */
function unreviewed(overrides: Partial<PrStateReading> = {}): PrStateReading {
  return settledReading({
    expectedReviewers: [],
    reviews: [],
    reviewConfiguration: { kind: 'absent' },
    ...overrides,
  });
}

describe('computePrVerdict over local reviews', () => {
  it.each<[string, PrStateReading['reviewConfiguration']]>([
    ['no automatic reviewer is configured', { kind: 'absent' }],
    [
      'an automatic reviewer is configured',
      { kind: 'configured', reviewOnPush: true, reviewDraft: false },
    ],
    ['the configuration could not be read', { kind: 'unread', reason: 'rules not readable' }],
  ])(
    'settles a pull request no one on GitHub reviews on a local review bound to the head, at once, where %s',
    (_case, config) => {
      const verdict = computePrVerdict(
        unreviewed({ localReviews: locals([localReview()]), reviewConfiguration: config }),
      );

      expect(verdict.state).toBe('SETTLE-READY');
      expect(verdict.evidence[0]).toBe(
        'local review leg bound to the head; no reviewer on GitHub is requested, asked or reviewing, and no review run is live',
      );
      expect(verdict.evidence).toContain(
        'local review by code-expert: APPROVED on aaaaaaaaaaaa (comment IC_local)',
      );
    },
  );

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
    );

    expect(verdict.state).toBe('SETTLE-READY');
  });

  it('does not settle on a local review a push has unbound', () => {
    const verdict = computePrVerdict(
      unreviewed({ localReviews: locals([localReview({ commitOid: OLD_TIP })]) }),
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
    );

    expect(verdict.state).toBe('WAITING-REVIEW-RUN-LIVE');
  });

  it.each<[string, PrStateReading['reviewRuns']]>([
    ['unavailable', { kind: 'unavailable', reason: 'gh agent-task is not installed' }],
    ['truncated', { kind: 'read', runs: [], truncated: true }],
  ])('does not settle on a local review while the run surface is %s', (_how, reviewRuns) => {
    const verdict = computePrVerdict(
      unreviewed({ localReviews: locals([localReview()]), reviewRuns }),
    );

    expect(verdict.state).toBe('UNCLASSIFIED-EVIDENCE');
  });
});

describe('computePrVerdict over local reviews that block or are refused', () => {
  it("names a bound local change request beside a reviewer's on GitHub", () => {
    const verdict = computePrVerdict(
      unreviewed({
        reviews: [
          {
            author: 'a-colleague',
            authorKind: 'person',
            association: 'COLLABORATOR',
            state: 'CHANGES_REQUESTED',
            body: 'Fix the parse.',
            commitOid: TIP,
            submittedAt: '2026-08-06T08:50:00Z',
          },
        ],
        localReviews: locals([localReview({ verdict: 'CHANGES REQUESTED' })]),
      }),
    );

    expect(verdict.state).toBe('CHANGES-REQUESTED');
    expect(verdict.evidence[0]).toMatch(/^a change request stands: a-colleague/);
    expect(verdict.evidence[1]).toMatch(/^local review by code-expert: CHANGES REQUESTED/);
  });

  it.each([
    ['no one on GitHub reviews', unreviewed],
    ['a settled round on GitHub', settledReading],
  ])('blocks on a bound local review that requests changes, with %s', (_who, base) => {
    const verdict = computePrVerdict(
      base({ localReviews: locals([localReview({ verdict: 'CHANGES REQUESTED' })]) }),
    );

    expect(verdict.state).toBe('CHANGES-REQUESTED');
    expect(verdict.evidence[0]).toBe(
      'local review by code-expert: CHANGES REQUESTED on aaaaaaaaaaaa (comment IC_local) — the latest by code-expert bound to the head; a later local review of the head by the same reviewer ends it',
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
    [
      'a reviewer approves and requests changes at the same time, the approval read first',
      [localReview({ id: 'IC_2' }), localReview({ id: 'IC_1', verdict: 'CHANGES REQUESTED' })],
    ],
  ])('blocks when %s', (_case, reviews) => {
    const verdict = computePrVerdict(unreviewed({ localReviews: locals(reviews) }));

    expect(verdict.state).toBe('CHANGES-REQUESTED');
    expect(verdict.evidence[0]).toBe(
      'local review by code-expert: CHANGES REQUESTED on aaaaaaaaaaaa (comment IC_1) — the latest by code-expert bound to the head; a later local review of the head by the same reviewer ends it',
    );
  });

  it("quotes a refused local review by the tool's account and decides on it", () => {
    const refused: RefusedLocalReview = {
      id: 'IC_edited',
      reportedAt: '2026-07-21T12:30:00Z',
      precondition: 'edited after it was posted',
      quote: '**Reviewer:** `code-expert`',
      reviewer: 'code-expert',
    };
    const verdict = computePrVerdict(
      settledReading({ localReviews: locals([localReview()], [refused]) }),
    );

    expect(verdict.state).toBe('UNCLASSIFIED-EVIDENCE');
    expect(verdict.evidence[0]).toBe(
      "local review comment IC_edited by the merge tool's account refused: edited after it was posted (**Reviewer:** `code-expert`) — a local review of the head by code-expert posted after it answers it",
    );
  });

  it.each<[string, RefusedLocalReview['precondition']]>([
    ['an edited review', 'edited after it was posted'],
    ['a minimised review', 'minimised (hidden) on the pull request'],
  ])(
    'settles on a local review of the head by its reviewer posted after %s',
    (_case, precondition) => {
      const refused: RefusedLocalReview = {
        id: 'IC_old',
        reportedAt: '2026-07-21T12:00:10Z',
        precondition,
        quote: '**Reviewer:** `code-expert`',
        reviewer: 'code-expert',
      };
      const verdict = computePrVerdict(
        unreviewed({ localReviews: locals([localReview()], [refused]) }),
      );

      expect(verdict.state).toBe('SETTLE-READY');
    },
  );

  it.each<[string, RefusedLocalReview['precondition']]>([
    ['a minimised change request', 'minimised (hidden) on the pull request'],
    ['an edited change request', 'edited after it was posted'],
    ['a misshapen review', 'does not end with its verdict line'],
  ])(
    'keeps refusing on %s that only another reviewer has reviewed the head after',
    (_case, precondition) => {
      const refused: RefusedLocalReview = {
        id: 'IC_hidden',
        reportedAt: '2026-07-21T12:00:10Z',
        precondition,
        quote: '**Reviewer:** `code-expert`',
        reviewer: 'code-expert',
      };
      const verdict = computePrVerdict(
        unreviewed({
          localReviews: locals([localReview({ reviewer: 'security-expert' })], [refused]),
        }),
      );

      expect(verdict.state).toBe('UNCLASSIFIED-EVIDENCE');
      expect(verdict.evidence[0]).toBe(
        `local review comment IC_hidden by the merge tool's account refused: ${precondition} (**Reviewer:** \`code-expert\`) — a local review of the head by code-expert posted after it answers it`,
      );
    },
  );

  it('settles on any later local review of the head where the refused head names no reviewer', () => {
    const refused: RefusedLocalReview = {
      id: 'IC_misshapen',
      reportedAt: '2026-07-21T12:00:10Z',
      precondition: 'does not carry the fixed head',
      quote: '**Reviewer:** `@someone`',
      reviewer: null,
    };
    const verdict = computePrVerdict(
      unreviewed({
        localReviews: locals([localReview({ reviewer: 'security-expert' })], [refused]),
      }),
    );

    expect(verdict.state).toBe('SETTLE-READY');
  });
});

/** A vendor's review of the commit before the head. */
const EARLIER_GITHUB_REVIEW: PrStateReading['reviews'][number] = {
  author: COPILOT,
  authorKind: 'bot',
  state: 'COMMENTED',
  body: 'review round complete',
  commitOid: OLD_TIP,
  submittedAt: '2026-07-21T12:00:10Z',
};

describe('computePrVerdict over a local change request on an earlier commit', () => {
  const REQUEST = localReview({
    id: 'IC_request',
    verdict: 'CHANGES REQUESTED',
    commitOid: OLD_TIP,
  });
  const LATER = '2026-07-21T12:00:45Z';
  const BLOCKS =
    'local review by code-expert: CHANGES REQUESTED on bbbbbbbbbbbb (comment IC_request) — it blocks until a local review by code-expert of the present head (aaaaaaaaaaaa) is posted after it';

  it.each<[string, PrStateReading]>([
    ['no one on GitHub reviews', unreviewed()],
    [
      'a review on GitHub of the earlier commit',
      settledReading({ expectedReviewers: [COPILOT], reviews: [EARLIER_GITHUB_REVIEW] }),
    ],
    ['a settled round on GitHub', settledReading()],
  ])('blocks until its reviewer has reviewed the head, with %s', (_who, reading) => {
    const verdict = computePrVerdict({ ...reading, localReviews: locals([REQUEST]) });

    expect(verdict.state).toBe('CHANGES-REQUESTED');
    expect(verdict.evidence[0]).toBe(BLOCKS);
  });

  it('blocks where a rewritten history dropped its commit', () => {
    const verdict = computePrVerdict(settledReading({ localReviews: locals([], [], [REQUEST]) }));

    expect(verdict.state).toBe('CHANGES-REQUESTED');
    expect(verdict.evidence[0]).toBe(BLOCKS);
  });

  it.each<[string, PrStateReading, LocalReviewReading]>([
    [
      'no one on GitHub reviews',
      unreviewed(),
      locals([REQUEST, localReview({ reportedAt: LATER })]),
    ],
    [
      'a review on GitHub of the earlier commit',
      settledReading({ expectedReviewers: [COPILOT], reviews: [EARLIER_GITHUB_REVIEW] }),
      locals([REQUEST, localReview({ reportedAt: LATER })]),
    ],
    [
      'its commit dropped by a rewritten history',
      unreviewed(),
      locals([localReview({ reportedAt: LATER })], [], [REQUEST]),
    ],
  ])('settles once its reviewer approves the head, with %s', (_who, reading, localReviews) => {
    const verdict = computePrVerdict({ ...reading, localReviews });

    expect(verdict.state).toBe('SETTLE-READY');
  });

  it('settles once its reviewer approves a commit with the same content as the head', () => {
    const reviewed = 'c'.repeat(40);
    const verdict = computePrVerdict(
      unreviewed({
        localReviews: locals([REQUEST, localReview({ commitOid: reviewed, reportedAt: LATER })]),
        content: {
          kind: 'read',
          head: syntheticPatchId('1'),
          reviewed: [
            { oid: OLD_TIP, content: { kind: 'id', id: syntheticPatchId('2') } },
            { oid: reviewed, content: { kind: 'id', id: syntheticPatchId('1') } },
          ],
        },
      }),
    );

    expect(verdict.state).toBe('SETTLE-READY');
  });

  it.each<[string, LocalReview]>([
    [
      'another reviewer approves the head',
      localReview({ reviewer: 'security-expert', reportedAt: LATER }),
    ],
    [
      'its reviewer approved the head before the request',
      localReview({ reportedAt: '2026-07-21T12:00:15Z' }),
    ],
    [
      'its reviewer approves the head at the same time',
      localReview({ reportedAt: REQUEST.reportedAt }),
    ],
    [
      'its reviewer approves a commit that is not the head',
      localReview({ commitOid: 'c'.repeat(40), reportedAt: LATER }),
    ],
  ])('goes on blocking when %s', (_case, other) => {
    const verdict = computePrVerdict(unreviewed({ localReviews: locals([REQUEST, other]) }));

    expect(verdict.state).toBe('CHANGES-REQUESTED');
    expect(verdict.evidence[0]).toBe(BLOCKS);
  });

  it('blocks for the reviewer that has not come back when two asked for changes', () => {
    const verdict = computePrVerdict(
      unreviewed({
        localReviews: locals([
          REQUEST,
          { ...REQUEST, id: 'IC_other', reviewer: 'security-expert' },
          localReview({ id: 'IC_back', reviewer: 'security-expert', reportedAt: LATER }),
        ]),
      }),
    );

    expect(verdict.state).toBe('CHANGES-REQUESTED');
    expect(verdict.evidence[0]).toBe(BLOCKS);
    expect(verdict.evidence.join('\n')).not.toContain('security-expert');
  });
});

describe('computePrVerdict over local reviews that do not settle', () => {
  it.each([
    ['no one on GitHub reviews', unreviewed, 'SILENT-WAIT-NO-REVIEWER'],
    ['a settled round on GitHub', settledReading, 'SETTLE-READY'],
  ])(
    'does not settle on an approval of a commit a rewritten history dropped, with %s',
    (_who, base, state) => {
      const dropped = localReview({ commitOid: 'd'.repeat(40) });
      const verdict = computePrVerdict(base({ localReviews: locals([], [], [dropped]) }));

      expect(verdict.state).toBe(state);
    },
  );

  it.each<[string, Partial<PrStateReading>, PrVerdict['state']]>([
    [
      'a bot with a pending request',
      { expectedReviewers: [COPILOT], reviewRequests: [COPILOT] },
      'WAITING-REVIEW-REQUESTED',
    ],
    [
      'a bot asked for a round',
      {
        expectedReviewers: [COPILOT],
        roundRequests: [{ reviewer: COPILOT, at: '2026-07-21T12:00:20Z' }],
      },
      'WAITING-REVIEW-REQUESTED',
    ],
    [
      'a connector that has commented',
      { expectedReviewers: ['chatgpt-codex-connector'] },
      'SETTLED-NO-REVIEW',
    ],
  ])('does not settle on a local review alone where there is %s', (_who, shown, state) => {
    const verdict = computePrVerdict(
      unreviewed({ localReviews: locals([localReview()]), ...shown }),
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
            state: 'COMMENTED',
            body: '',
            commitOid: TIP,
            submittedAt: '2026-07-21T12:00:50Z',
          },
        ],
      }),
    );

    expect(verdict.state).toBe('UNCLASSIFIED-EVIDENCE');
    expect(verdict.evidence[0]).toContain('by a-person');
    expect(verdict.evidence[0]).toContain(
      'request a review, and the pull request merges as reviewed',
    );
  });
});

/** A code scanner's comment on a line, as the review harvest reads it: a bot's, with no body of its own. */
const BOT_LINE_COMMENT: PrStateReading['reviews'][number] = {
  author: 'a-code-scanner',
  authorKind: 'bot',
  state: 'COMMENTED',
  body: '',
  opensThread: true,
  commitOid: OLD_TIP,
  submittedAt: '2026-07-21T12:00:10Z',
};

describe('computePrVerdict over a local review and a bot’s comment on a line', () => {
  it('settles, naming the comment, once every review thread is resolved', () => {
    const verdict = computePrVerdict(
      unreviewed({
        localReviews: locals([localReview()]),
        reviews: [BOT_LINE_COMMENT],
        reviewThreads: { total: 1, unresolved: 0 },
      }),
    );

    expect(verdict.state).toBe('SETTLE-READY');
    expect(verdict.evidence.join('\n')).toContain('a-code-scanner');
  });

  it('holds while a review thread is open', () => {
    const verdict = computePrVerdict(
      unreviewed({
        localReviews: locals([localReview()]),
        reviews: [BOT_LINE_COMMENT],
        reviewThreads: { total: 1, unresolved: 1 },
      }),
    );

    expect(verdict.state).toBe('THREADS-OPEN');
  });

  it('does not settle over the comment while a thread is open, whatever was checked before', () => {
    const verdict = noReviewerVerdict(
      unreviewed({
        localReviews: locals([localReview()]),
        reviews: [BOT_LINE_COMMENT],
        reviewThreads: { total: 1, unresolved: 1 },
      }),
    );

    expect(verdict.state).toBe('UNCLASSIFIED-EVIDENCE');
    expect(verdict.evidence[0]).toContain('by a-code-scanner');
  });

  it.each<[string, Partial<PrStateReading['reviews'][number]>]>([
    ['a person', { authorKind: 'person' }],
    ['an account that is neither a person nor a bot', { authorKind: 'other' }],
    ['an account whose kind was not read', { authorKind: undefined }],
    ['a bot that approved', { state: 'APPROVED' }],
    ['a bot whose review was dismissed', { state: 'DISMISSED' }],
    ['a bot whose review is a draft', { state: 'PENDING' }],
  ])('holds over the review of %s', (_who, differs) => {
    const verdict = computePrVerdict(
      unreviewed({
        localReviews: locals([localReview()]),
        reviews: [{ ...BOT_LINE_COMMENT, ...differs }],
      }),
    );

    expect(verdict.state).toBe('UNCLASSIFIED-EVIDENCE');
    expect(verdict.evidence[0]).toContain('by a-code-scanner');
  });

  it('holds over a bot’s change request', () => {
    const verdict = computePrVerdict(
      unreviewed({
        localReviews: locals([localReview()]),
        reviews: [{ ...BOT_LINE_COMMENT, state: 'CHANGES_REQUESTED' }],
      }),
    );

    expect(verdict.state).toBe('CHANGES-REQUESTED');
  });

  it('holds over a bot’s comment with a body, naming that reviewer alone', () => {
    const verdict = computePrVerdict(
      unreviewed({
        localReviews: locals([localReview()]),
        reviews: [
          BOT_LINE_COMMENT,
          { ...BOT_LINE_COMMENT, author: 'another-bot', body: 'Read this.' },
        ],
      }),
    );

    expect(verdict.state).toBe('UNCLASSIFIED-EVIDENCE');
    expect(verdict.evidence[0]).toContain('by another-bot (');
  });
});

describe('computePrVerdict where the reading knows no bot identity', () => {
  it('says, where the reading knows no bot identity, that it reads no local review', () => {
    const verdict = computePrVerdict(unreviewed());

    expect(verdict.state).toBe('SILENT-WAIT-NO-REVIEWER');
    expect(verdict.evidence[0]).toContain('post a local review of the head');
    expect(verdict.evidence[1]).toBe(
      'local reviews are not read here (no bot identity is known to this reading); merge-bot merge reads them',
    );
  });

  it('says on a settled round, where the reading knows no bot identity, that it reads no local review', () => {
    const verdict = computePrVerdict(settledReading());

    expect(verdict.state).toBe('SETTLE-READY');
    expect(verdict.evidence).toContain(
      'local reviews are not read here (no bot identity is known to this reading); merge-bot merge reads them',
    );
  });

  it('says nothing of unread local reviews where the reading knows the bot identity', () => {
    const verdict = computePrVerdict(settledReading({ localReviews: locals([]) }));

    expect(verdict.evidence.join('\n')).not.toContain('local reviews are not read here');
  });

  it('reads the expected reviewers as before when the reading holds no local review', () => {
    expect(computePrVerdict(settledReading()).state).toBe('SETTLE-READY');
    expect(computePrVerdict(unreviewed()).state).toBe('SILENT-WAIT-NO-REVIEWER');
    expect(settledReading().expectedReviewers).toStrictEqual([COPILOT]);
  });
});
