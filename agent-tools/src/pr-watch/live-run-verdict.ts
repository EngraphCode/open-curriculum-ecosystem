import type { ReviewerLeg } from './reviewer-legs.js';
import { hasLiveReviewRun, runsReadInFull } from './run-evidence.js';
import { readingEvidence } from './settlement-evidence.js';
import type { PrStateReading, PrVerdict } from './state-types.js';

/**
 * The holds on a round whose legs are otherwise settled: a live review run,
 * review runs not read in full, and a review requested of a team. Split from
 * `settlement.ts`, which composes them.
 *
 * @packageDocumentation
 */

/**
 * A review run in flight for the pull request holds a round whose legs are
 * otherwise settled, whatever the legs read: a run carries no reviewer
 * identity, so one that maps to no pending request backs no leg, and a
 * review in progress is waited for whoever it is by.
 *
 * @returns the waiting verdict, or `undefined` when no run is live
 */
export function liveRunVerdict(
  reading: PrStateReading,
  legs: readonly ReviewerLeg[],
): PrVerdict | undefined {
  if (!hasLiveReviewRun(reading)) {
    return undefined;
  }
  return {
    state: 'WAITING-REVIEW-RUN-LIVE',
    evidence: [
      'a review run is live for this pull request and maps to no pending request — a review in progress is waited for',
      ...legs.map((leg) => `${leg.reviewer}: ${leg.state} — ${leg.detail}`),
      ...readingEvidence(reading),
    ],
  };
}

/**
 * A round whose legs are settled is not ready while the review runs were not
 * read in full: a run listed past the window, or a live run whose view could
 * not be read, may be a review in progress, as it is on the path with no
 * review (`merge-bot/merge-no-review.ts`).
 *
 * @returns the refusing verdict, or `undefined` when the runs were read in full
 */
export function unreadRunsVerdict(
  reading: PrStateReading,
  legs: readonly ReviewerLeg[],
): PrVerdict | undefined {
  if (runsReadInFull(reading)) {
    return undefined;
  }
  return {
    state: 'UNCLASSIFIED-EVIDENCE',
    evidence: [
      'the review runs were not read in full, so a review in progress cannot be ruled out — read the pull request again',
      ...legs.map((leg) => `${leg.reviewer}: ${leg.state} — ${leg.detail}`),
      ...readingEvidence(reading),
    ],
  };
}

/**
 * A review requested of a team holds the round while it is pending. The team
 * names no one, so it is no reviewer leg; the request is unfinished all the
 * same.
 *
 * @returns the waiting verdict, or `undefined` when no team is asked
 */
export function teamRequestVerdict(
  reading: PrStateReading,
  legs: readonly ReviewerLeg[],
): PrVerdict | undefined {
  if (reading.teamRequests.length === 0) {
    return undefined;
  }
  return {
    state: 'WAITING-REVIEW-REQUESTED',
    evidence: [
      ...reading.teamRequests.map((team) => `a review requested of the team ${team} is pending`),
      ...legs.map((leg) => `${leg.reviewer}: ${leg.state} — ${leg.detail}`),
      ...readingEvidence(reading),
    ],
  };
}
