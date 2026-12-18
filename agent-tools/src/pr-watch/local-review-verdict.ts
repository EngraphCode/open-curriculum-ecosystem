import { reviewBinds } from './content-binding.js';
import { BLOCKING_VERDICT } from './local-review-format.js';
import type { LocalReview } from './local-reviews.js';
import { liveRunVerdict } from './live-run-verdict.js';
import { readingEvidence } from './settlement-evidence.js';
import type { PrStateReading, PrVerdict } from './state-types.js';

/**
 * What the local reviews a pull request carries say of its verdict
 * (`local-reviews.ts`). Composed first by the reviewer-leg half of the
 * verdict (`settlement.ts`), so a local review that blocks is never
 * outranked by a settled round.
 *
 * - A local review the reading refused (edited, misshapen) is quoted and
 *   decides the verdict as UNCLASSIFIED-EVIDENCE: what the tool's own
 *   account wrote with the head is never read as silence.
 * - A local review that binds the head (exactly, or by content) and states
 *   CHANGES REQUESTED blocks the merge as CHANGES-REQUESTED. A push after it
 *   unbinds it, as it unbinds any review.
 * - With no reviewer shown on the pull request (no bot requested or asked
 *   for a round, no connector comment, no review), a local review that binds
 *   the head settles the pull request with no quiet window: nothing on
 *   GitHub is composing behind a reviewer that ran off it. A live review run
 *   holds it, and so does a run surface not read in full, since the missing
 *   run may be a review in progress. A review that arrives later is surveyed
 *   at the next checkpoint: the measured state decides.
 *
 * What a program can check is that the report for this head exists on the
 * pull request unaltered and was posted by the tool's own account, not that
 * a reviewer ran. Pure.
 *
 * @packageDocumentation
 */

function boundLocalReviews(reading: PrStateReading): LocalReview[] {
  return reading.localReviews.reviews.filter((review) => reviewBinds(review, reading));
}

function reviewLine(review: LocalReview): string {
  return `local review by ${review.reviewer}: ${review.verdict} on ${review.commitOid.slice(0, 12)} (comment ${review.id})`;
}

/**
 * The verdict the local reviews decide on any pull request, whoever else
 * reviews it: a refusal, or a bound change request.
 *
 * @returns the deciding verdict, or `undefined` when they decide nothing
 */
export function localReviewBlock(reading: PrStateReading): PrVerdict | undefined {
  const { refused } = reading.localReviews;
  if (refused.length > 0) {
    return {
      state: 'UNCLASSIFIED-EVIDENCE',
      evidence: [
        ...refused.map(
          (refusal) =>
            `local review comment ${refusal.id} by the merge tool's account refused: ${refusal.precondition} (${refusal.quote})`,
        ),
        ...readingEvidence(reading),
      ],
    };
  }
  const requested = boundLocalReviews(reading).filter(
    (review) => review.verdict === BLOCKING_VERDICT,
  );
  if (requested.length > 0) {
    return {
      state: 'CHANGES-REQUESTED',
      evidence: [
        ...requested.map((review) => `${reviewLine(review)} — it binds the head`),
        ...readingEvidence(reading),
      ],
    };
  }
  return undefined;
}

/**
 * The verdict of a pull request no reviewer on GitHub shows, settled on its
 * local reviews.
 *
 * @returns SETTLE-READY with no quiet window when a local review binds the
 *   head and no review run is live or unread; the waiting verdict when one
 *   may be; `undefined` when no local review binds the head
 */
function localReviewSettlement(reading: PrStateReading): PrVerdict | undefined {
  const bound = boundLocalReviews(reading);
  if (bound.length === 0) {
    return undefined;
  }
  const live = liveRunVerdict(reading, []);
  if (live !== undefined) {
    return live;
  }
  if (reading.reviewRuns.kind !== 'read' || reading.reviewRuns.truncated === true) {
    return {
      state: 'SILENT-WAIT-RUNS-UNREADABLE',
      evidence: [
        'a local review binds the head, but the review runs were not read in full: a review in progress cannot be ruled out',
        ...bound.map(reviewLine),
        ...readingEvidence(reading),
      ],
    };
  }
  return {
    state: 'SETTLE-READY',
    evidence: [
      'local review leg bound to the head; no reviewer on GitHub is requested, asked or reviewing, and no review run is live — no quiet window',
      ...bound.map(reviewLine),
      'a local review shows that a report for this head exists unaltered, posted by the merge tool; it cannot show that the reviewer ran',
      ...readingEvidence(reading),
    ],
  };
}

// A pull request nobody has reviewed and nobody is asked to review never
// settles on its own: a review is requested, or the merge command is given
// the caller's reason for none (`merge-bot/merge-no-review.ts`). The
// set names who holds a round, so it can be empty while a review the set
// leaves out exists (`expected-reviewers.ts`, `reviewsByOthers`); the merge
// command checks for those before a reason stands in, and says what it found.
function noReviewVerdict(reading: PrStateReading): PrVerdict {
  return {
    state: 'SILENT-WAIT-NO-REVIEWER',
    evidence: [
      'no reviewer: no review with a body exists on any commit of this pull request and none is requested or in progress — request one, or give merge-bot merge the reason this change needs none (--no-review-reason-file); a merge refused with a reason given says what stood in its way',
      ...readingEvidence(reading),
    ],
  };
}

/**
 * The verdict of a pull request no reviewer on GitHub shows: settled on a
 * local review that binds the head; else a run in flight before anyone has
 * reviewed, which is the first review in progress; else no review.
 */
export function noReviewerVerdict(reading: PrStateReading): PrVerdict {
  return localReviewSettlement(reading) ?? liveRunVerdict(reading, []) ?? noReviewVerdict(reading);
}
