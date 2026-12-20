import { NO_CONTENT } from './content-binding.js';
import { NO_LOCAL_REVIEWS } from './local-reviews.js';
import type { PrStateReading } from './state-types.js';

/**
 * The settled-PR reading the `pr state` verdict specs start from: green
 * checks anchored at 12:00Z, one tip-bound Copilot review at 12:05Z, no
 * threads open. Variation is expressed through `overrides` at call sites,
 * never by editing this base (consolidate-at-second-consumer: the settlement
 * suites share one premise). The merge-bot suites carry their own base in
 * `merge-bot/test-helpers/pr-state-reading.ts`, anchored to their own clock.
 */

export const TIP = 'a'.repeat(40);
export const OLD_TIP = 'b'.repeat(40);
export const COPILOT = 'copilot-pull-request-reviewer';

export function settledReading(overrides: Partial<PrStateReading> = {}): PrStateReading {
  return {
    number: 999,
    url: 'https://github.com/oaknational/oak-open-curriculum-ecosystem/pull/999',
    author: 'app/el-graphael',
    state: 'OPEN',
    isDraft: false,
    mergeable: 'MERGEABLE',
    mergeStateStatus: 'BLOCKED',
    headRefOid: TIP,
    baseRefName: 'main',
    checks: { total: 3, passed: 3, failed: 0, pending: 0 },
    namedChecks: [
      { name: 'secret-scan', bucket: 'passed', completedAt: null },
      { name: 'SonarCloud Code Analysis', bucket: 'passed', completedAt: null },
      { name: 'CI / static-checks', bucket: 'passed', completedAt: null },
    ],
    checksGreenAt: '2026-07-21T12:00:00Z',
    reviewThreads: { total: 4, unresolved: 0 },
    autoMergeArmed: false,
    viewer: 'the-owner',
    reviewRequests: [],
    teamRequests: [],
    roundRequests: [],
    setAsideRequests: [],
    expectedReviewers: [COPILOT],
    reviews: [
      {
        author: COPILOT,
        state: 'COMMENTED',
        body: 'Reviewed 2 of 2 files.',
        commitOid: TIP,
        submittedAt: '2026-07-21T12:05:00Z',
      },
    ],
    completionComments: { reviews: [], refused: [], notices: [] },
    localReviews: NO_LOCAL_REVIEWS,
    reviewRuns: { kind: 'read', runs: [] },
    reviewConfiguration: { kind: 'unread', reason: 'the test reading declares none' },
    content: NO_CONTENT,
    ...overrides,
  };
}
