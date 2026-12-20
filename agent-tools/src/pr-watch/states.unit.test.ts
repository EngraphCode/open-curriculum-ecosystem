import { describe, expect, it } from 'vitest';

import { PR_VERDICT_STATES } from './state-types.js';
import { COPILOT, OLD_TIP, settledReading, TIP } from './state-reading-fixture.js';

const CODEX = 'chatgpt-codex-connector';
import { computePrVerdict } from './states.js';

/**
 * The D1 verdict function: one closed, typed verdict per compound reading,
 * executing the pr-lifecycle SKILL review-round state machine. Every
 * silent-wait class from the 2026-07-20/21 net-to-zero drive has a regression
 * fixture, plus the r2 classes: per-reviewer legs (never collapsed) and the
 * latestReviews backwards-pointer.
 */

/** A locale ordering of state names, so two listings compare independent of declaration order. */
const byLocale = (left: string, right: string): number => left.localeCompare(right);

describe('PR_VERDICT_STATES', () => {
  it('is the closed set from the plan plus the typed extensions', () => {
    expect([...PR_VERDICT_STATES].sort(byLocale)).toEqual(
      [
        'SETTLE-READY',
        'DRAFT',
        'WAITING-REVIEW-RUN-LIVE',
        'WAITING-REVIEW-REQUESTED',
        'SILENT-WAIT-NO-REVIEWER',
        'CHECKS-RUNNING',
        'CHECKS-RED',
        'THREADS-OPEN',
        'CHANGES-REQUESTED',
        'BEHIND-BASE',
        'ARMED-BEHIND-RED',
        'QUOTA-SKIPPED',
        'SETTLED-NO-REVIEW',
        'CHANGES-REQUESTED',
        'UNCLASSIFIED-EVIDENCE',
        'MERGED',
        'CLOSED',
        'CONFLICT-DIRTY',
      ].sort(byLocale),
    );
  });
});

describe('computePrVerdict — the unanswered settled round (security D1, 2026-08-06)', () => {
  // A leg no review of the tip answers, with no request of its reviewer
  // unfinished, lets a WATCH end; it never launders "nobody reviewed" into
  // merge-eligibility. Such a round gets its own typed state, mirroring the
  // QUOTA-SKIPPED carve-out.
  it('a round settled ONLY by unanswered legs reads SETTLED-NO-REVIEW, never SETTLE-READY', () => {
    const verdict = computePrVerdict(settledReading({ reviews: [] }));

    expect(verdict.state).toBe('SETTLED-NO-REVIEW');
    expect(verdict.evidence[0]).toContain(`${COPILOT} did not review this tip`);
    expect(verdict.evidence[0]).toContain('request a review again');
  });

  it('a live review run holds the round whatever the legs read', () => {
    const verdict = computePrVerdict(
      settledReading({
        reviews: [],
        reviewRuns: {
          kind: 'read',
          runs: [
            {
              id: 'run-1',
              name: 'copilot review',
              createdAt: '2026-07-21T12:01:00Z',
              completedAt: null,
            },
          ],
        },
      }),
    );

    expect(verdict.state).toBe('WAITING-REVIEW-RUN-LIVE');
  });

  it('one SATISFIED leg does not launder another reviewer’s unanswered leg', () => {
    const verdict = computePrVerdict(
      settledReading({ expectedReviewers: [COPILOT, 'second-reviewer'] }),
    );

    expect(verdict.state).toBe('SETTLED-NO-REVIEW');
    expect(verdict.evidence.join('\n')).toContain('second-reviewer');
  });
});

describe('computePrVerdict — terminal and conflict states', () => {
  it('reports MERGED regardless of other legs', () => {
    const verdict = computePrVerdict(
      settledReading({ state: 'MERGED', checks: { total: 3, passed: 1, failed: 1, pending: 1 } }),
    );
    expect(verdict.state).toBe('MERGED');
  });

  it('reports CLOSED (typed refusal) for closed-unmerged', () => {
    expect(computePrVerdict(settledReading({ state: 'CLOSED' })).state).toBe('CLOSED');
  });

  it('reports CONFLICT-DIRTY on CONFLICTING or DIRTY', () => {
    expect(computePrVerdict(settledReading({ mergeable: 'CONFLICTING' })).state).toBe(
      'CONFLICT-DIRTY',
    );
    expect(
      computePrVerdict(settledReading({ mergeable: 'UNKNOWN', mergeStateStatus: 'DIRTY' })).state,
    ).toBe('CONFLICT-DIRTY');
  });
});

describe('computePrVerdict — the armed-behind-red regression class (#437, 2026-07-21)', () => {
  it('an armed auto-merge behind a red check can NEVER read healthy, and names the check', () => {
    const verdict = computePrVerdict(
      settledReading({
        autoMergeArmed: true,
        checks: { total: 3, passed: 2, failed: 1, pending: 0 },
        namedChecks: [
          { name: 'secret-scan', bucket: 'passed', completedAt: null },
          { name: 'CI / static-checks', bucket: 'passed', completedAt: null },
          { name: 'SonarCloud Code Analysis', bucket: 'failed', completedAt: null },
        ],
      }),
    );
    expect(verdict.state).toBe('ARMED-BEHIND-RED');
    expect(verdict.evidence.join('\n')).toContain('SonarCloud Code Analysis');
  });

  it('unarmed red reads CHECKS-RED; red outranks pending', () => {
    expect(
      computePrVerdict(
        settledReading({
          checks: { total: 2, passed: 0, failed: 1, pending: 1 },
          namedChecks: [
            { name: 'CI / test', bucket: 'failed', completedAt: null },
            { name: 'CI / build', bucket: 'pending', completedAt: null },
          ],
        }),
      ).state,
    ).toBe('CHECKS-RED');
  });
});

describe('computePrVerdict — checks and threads ladder', () => {
  it('reports CHECKS-RUNNING while pending, and zero checks are never vacuously green', () => {
    expect(
      computePrVerdict(
        settledReading({
          checks: { total: 2, passed: 1, failed: 0, pending: 1 },
          namedChecks: [
            { name: 'secret-scan', bucket: 'passed', completedAt: null },
            { name: 'CI / test', bucket: 'pending', completedAt: null },
          ],
        }),
      ).state,
    ).toBe('CHECKS-RUNNING');
    expect(
      computePrVerdict(
        settledReading({ checks: { total: 0, passed: 0, failed: 0, pending: 0 }, namedChecks: [] }),
      ).state,
    ).toBe('CHECKS-RUNNING');
  });

  it('reports THREADS-OPEN when checks green but threads unresolved', () => {
    expect(
      computePrVerdict(settledReading({ reviewThreads: { total: 5, unresolved: 2 } })).state,
    ).toBe('THREADS-OPEN');
  });
});

describe('computePrVerdict — per-reviewer legs (the collapsed-legs r2 class)', () => {
  it('one reviewer’s current review never settles another expected reviewer’s owed leg', () => {
    const verdict = computePrVerdict(
      settledReading({ expectedReviewers: [COPILOT, 'claude'], reviewRequests: ['claude'] }),
    );
    expect(verdict.state).toBe('WAITING-REVIEW-REQUESTED');
    expect(verdict.evidence).toContain('a review requested of claude is unfinished');
  });

  it('an old-tip review submitted LATER never hides the current-tip review (backwards pointer)', () => {
    const verdict = computePrVerdict(
      settledReading({
        reviews: [
          {
            author: COPILOT,
            state: 'COMMENTED',
            body: 'Reviewed current tip.',
            commitOid: TIP,
            submittedAt: '2026-07-21T12:01:00Z',
          },
          {
            author: COPILOT,
            state: 'COMMENTED',
            body: 'Older-tip job finishing late.',
            commitOid: OLD_TIP,
            submittedAt: '2026-07-21T12:09:00Z',
          },
        ],
      }),
    );
    expect(verdict.state).toBe('SETTLE-READY');
  });

  it('a review of an earlier commit, with no round asked since, meets the rule: the leg owes nothing and the round settles', () => {
    const verdict = computePrVerdict(
      settledReading({
        reviews: [
          {
            author: COPILOT,
            state: 'COMMENTED',
            body: 'Reviewed an older push.',
            commitOid: OLD_TIP,
            submittedAt: '2026-07-21T12:01:00Z',
          },
        ],
      }),
    );
    expect(verdict.state).toBe('SETTLE-READY');
    expect(verdict.evidence.join('\n')).toContain(`${COPILOT}: UNOWED`);
  });

  it('an empty commitOid never proves tip binding: the leg reads unanswered and the round is not merge-eligible', () => {
    const verdict = computePrVerdict(
      settledReading({
        reviews: [
          {
            author: COPILOT,
            state: 'COMMENTED',
            body: 'Reviewed.',
            commitOid: '',
            submittedAt: '2026-07-21T12:05:00Z',
          },
        ],
      }),
    );
    expect(verdict.state).toBe('SETTLED-NO-REVIEW');
  });
});

describe('computePrVerdict — empty-bodied reviews never settle a round (the thread-reply artefact)', () => {
  it('a tip-bound EMPTY review never satisfies the leg — the round is not merge-eligible', () => {
    const verdict = computePrVerdict(
      settledReading({
        reviews: [
          {
            author: COPILOT,
            state: 'COMMENTED',
            body: '',
            commitOid: TIP,
            submittedAt: '2026-07-21T12:05:00Z',
          },
        ],
      }),
    );
    expect(verdict.state).toBe('SETTLED-NO-REVIEW');
  });
});

describe('computePrVerdict — run liveness per reviewer', () => {
  it('WAITING-REVIEW-RUN-LIVE when the owed requested reviewer has a live run', () => {
    const verdict = computePrVerdict(
      settledReading({
        reviews: [],
        reviewRequests: [COPILOT],
        reviewRuns: {
          kind: 'read',
          runs: [
            { id: 'run-1', name: 'Review from @a-person', createdAt: 't0', completedAt: null },
          ],
        },
      }),
    );
    expect(verdict.state).toBe('WAITING-REVIEW-RUN-LIVE');
  });

  it('WAITING-REVIEW-REQUESTED when a requested review has no run seen, whatever the run surface shows', () => {
    const completed = computePrVerdict(
      settledReading({
        reviews: [],
        reviewRequests: [COPILOT],
        reviewRuns: {
          kind: 'read',
          runs: [
            {
              id: 'run-1',
              name: 'Review from @a-person',
              createdAt: 't0',
              completedAt: '2026-07-21T12:40:00Z',
            },
          ],
        },
      }),
    );
    expect(completed.state).toBe('WAITING-REVIEW-REQUESTED');
    expect(completed.evidence).toContain(`a review requested of ${COPILOT} is unfinished`);
    const unavailable = computePrVerdict(
      settledReading({
        reviews: [],
        reviewRequests: [COPILOT],
        reviewRuns: { kind: 'unavailable', reason: 'gh agent-task missing' },
      }),
    );
    expect(unavailable.state).toBe('WAITING-REVIEW-REQUESTED');
  });

  it('WAITING-REVIEW-RUN-LIVE while a Codex round asked of it has its summary row running', () => {
    const verdict = computePrVerdict(
      settledReading({
        expectedReviewers: [COPILOT, CODEX],
        roundRequests: [{ reviewer: CODEX, at: '2026-07-21T12:06:00Z' }],
        completionComments: {
          reviews: [],
          refused: [
            {
              id: 'IC_summary',
              author: CODEX,
              reportedAt: '2026-07-21T12:06:30Z',
              precondition: 'names a code review still running',
              quote: '📝 **Code Review** | **Running** | `aaaaaaa`',
            },
          ],
          notices: [],
        },
      }),
    );
    expect(verdict.state).toBe('WAITING-REVIEW-RUN-LIVE');
  });

  it('WAITING-REVIEW-RUN-LIVE while Codex’s summary row reads running with no round asked of it', () => {
    const verdict = computePrVerdict(
      settledReading({
        expectedReviewers: [COPILOT, CODEX],
        completionComments: {
          reviews: [],
          refused: [
            {
              id: 'IC_summary',
              author: CODEX,
              reportedAt: '2026-07-21T12:06:30Z',
              precondition: 'names a code review still running',
              quote: '📝 **Code Review** | **Running** | `aaaaaaa`',
            },
          ],
          notices: [],
        },
      }),
    );
    expect(verdict.state).toBe('WAITING-REVIEW-RUN-LIVE');
    expect(verdict.evidence).toContain(`a review run of ${CODEX} is live`);
  });

  it('SETTLED-NO-REVIEW once Copilot’s check completed after the request with no review of the tip', () => {
    const verdict = computePrVerdict(
      settledReading({
        reviews: [],
        roundRequests: [{ reviewer: COPILOT, at: '2026-07-21T12:00:00Z' }],
        namedChecks: [
          ...settledReading().namedChecks,
          { name: COPILOT, bucket: 'passed', completedAt: '2026-07-21T12:04:00Z' },
        ],
        checks: { total: 4, passed: 4, failed: 0, pending: 0 },
      }),
    );
    expect(verdict.state).toBe('SETTLED-NO-REVIEW');
  });

  it('a settled round whose review runs could not be read is not ready: a review in progress cannot be ruled out', () => {
    const verdict = computePrVerdict(
      settledReading({ reviewRuns: { kind: 'unavailable', reason: 'gh agent-task missing' } }),
    );
    expect(verdict.state).toBe('UNCLASSIFIED-EVIDENCE');
    expect(verdict.evidence.join('\n')).toContain('review-run liveness unavailable');
    expect(verdict.evidence.join('\n')).toContain('not read in full');
  });

  it('a settled round whose review-run list is truncated is not ready: a review in progress cannot be ruled out', () => {
    const verdict = computePrVerdict(
      settledReading({
        reviewRuns: {
          kind: 'read',
          runs: [],
          truncated: true,
          note: 'agent-task list truncated at 100 — older runs unobserved',
        },
      }),
    );
    expect(verdict.state).toBe('UNCLASSIFIED-EVIDENCE');
    expect(verdict.evidence.join('\n')).toContain('not read in full');
  });

  it('WAITING-REVIEW-REQUESTED, not a live run, when Copilot’s check has passed with no completion time', () => {
    const verdict = computePrVerdict(
      settledReading({
        reviews: [],
        roundRequests: [{ reviewer: COPILOT, at: '2026-07-21T12:00:00Z' }],
        namedChecks: [
          ...settledReading().namedChecks,
          { name: COPILOT, bucket: 'passed', completedAt: null },
        ],
        checks: { total: 4, passed: 4, failed: 0, pending: 0 },
      }),
    );
    expect(verdict.state).toBe('WAITING-REVIEW-REQUESTED');
  });

  it('WAITING-REVIEW-REQUESTED while a review requested of a team is pending, and the team is no reviewer leg', () => {
    const verdict = computePrVerdict(settledReading({ teamRequests: ['platform-team'] }));
    expect(verdict.state).toBe('WAITING-REVIEW-REQUESTED');
    expect(verdict.evidence).toContain('a review requested of the team platform-team is pending');
    expect(verdict.evidence.join('\n')).not.toContain('platform-team: ');
  });

  it('WAITING-REVIEW-REQUESTED while a team is asked and nobody has reviewed', () => {
    const verdict = computePrVerdict(
      settledReading({ expectedReviewers: [], reviews: [], teamRequests: ['platform-team'] }),
    );
    expect(verdict.state).toBe('WAITING-REVIEW-REQUESTED');
  });
});

describe('computePrVerdict — base currency and vacuous sets', () => {
  it('a BEHIND base never reads settled — the founding BEHIND-stall class', () => {
    const verdict = computePrVerdict(settledReading({ mergeStateStatus: 'BEHIND' }));
    expect(verdict.state).toBe('BEHIND-BASE');
  });

  it('a pull request nobody has reviewed and no bot is reviewing never settles, however long checks have been green', () => {
    const verdict = computePrVerdict(settledReading({ expectedReviewers: [], reviews: [] }));
    expect(verdict.state).toBe('SILENT-WAIT-NO-REVIEWER');
    expect(verdict.evidence.join('\n')).toContain('no review');
    expect(verdict.evidence.join('\n')).toContain('request one');
  });

  it('a pull request whose only review bodies are skip notices reads as not reviewed', () => {
    // The reviewers the reading shows are empty: a skip notice makes nobody one.
    const verdict = computePrVerdict(
      settledReading({
        expectedReviewers: [],
        reviews: [
          {
            author: 'claude',
            state: 'COMMENTED',
            body: 'Code review skipped: your organization has no extra usage available.',
            commitOid: TIP,
            submittedAt: '2026-07-21T12:02:00Z',
          },
        ],
      }),
    );
    expect(verdict.state).toBe('SILENT-WAIT-NO-REVIEWER');
  });
});

describe('computePrVerdict — settlement (SKILL item 4)', () => {
  it('reads SETTLE-READY when every leg is settled', () => {
    expect(computePrVerdict(settledReading()).state).toBe('SETTLE-READY');
  });

  it('a settled round with a quota-skipped leg reads QUOTA-SKIPPED (owner ruling: skipped, not satisfied)', () => {
    const verdict = computePrVerdict(
      settledReading({
        expectedReviewers: [COPILOT, 'claude'],
        reviews: [
          ...settledReading().reviews,
          {
            author: 'claude',
            state: 'COMMENTED',
            body: '⚠️ **Code review skipped** — overage spend limit reached.',
            commitOid: TIP,
            submittedAt: '2026-07-21T12:05:30Z',
          },
        ],
      }),
    );
    expect(verdict.state).toBe('QUOTA-SKIPPED');
    expect(verdict.evidence.join('\n')).toContain('claude: SKIPPED');
  });
});

describe('computePrVerdict — round-6 classes (2026-07-21)', () => {
  it('a fully green settled DRAFT reads the typed DRAFT refusal, never SETTLE-READY (r6 regression)', () => {
    // Drafts cannot merge via the sanctioned landing path (the pr-throughput
    // invariant) — unlike review-gate BLOCKED (ratified landable), draftness
    // is a real merge blocker, so no settlement read may proceed over it.
    const verdict = computePrVerdict(settledReading({ isDraft: true }));
    expect(verdict.state).toBe('DRAFT');
    expect(verdict.evidence.join('\n')).toContain('mark ready for review');
  });
});

describe('computePrVerdict — round-4 residual classes (2026-07-21)', () => {
  it('an EMPTY review with no submittedAt is named as ignored and the round settles (#149 round two)', () => {
    const verdict = computePrVerdict(
      settledReading({
        reviews: [
          ...settledReading().reviews,
          { author: COPILOT, state: 'COMMENTED', body: '', commitOid: TIP, submittedAt: '' },
        ],
      }),
    );
    expect(verdict.state).toBe('SETTLE-READY');
    expect(verdict.evidence.join('\n')).toContain('1 tip-bound empty-bodied review ignored');
  });

  it('SETTLE-READY evidence hands over the body-tally inputs (SKILL item 2: bodies count into the round tally)', () => {
    // A summary-only review carrying findings in its body would otherwise
    // read healthy at zero threads. The instrument cannot classify prose as
    // findings (a CLEAN Copilot round also posts a non-empty summary body —
    // verified on the merged #460's final tip — so refusing on body PRESENCE
    // would deadlock every landing); it names the tally inputs instead.
    const verdict = computePrVerdict(settledReading());
    expect(verdict.state).toBe('SETTLE-READY');
    expect(verdict.evidence.join('\n')).toContain(
      `tip-bound review body present: ${COPILOT} (COMMENTED)`,
    );
  });
});
