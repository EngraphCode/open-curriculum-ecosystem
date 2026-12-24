import { reviewBinds } from './content-binding.js';
import { BLOCKING_VERDICT } from './local-review-format.js';
import type { LocalReview } from './local-reviews.js';
import type { PrStateReading } from './state-types.js';

/**
 * The local review legs of a pull request: the local reviews bound to its
 * head, of those the one that speaks for each reviewer, and the change
 * requests that block (`local-review-verdict.ts` decides on them). Pure.
 *
 * @packageDocumentation
 */

/** The local reviews that bind the head, exactly or by content. */
export function boundLocalReviews(reading: PrStateReading): LocalReview[] {
  return reading.localReviews.reviews.filter((review) => reviewBinds(review, reading));
}

/** Whether a review asks for changes. */
function isChangeRequest(review: LocalReview): boolean {
  return review.verdict === BLOCKING_VERDICT;
}

/** Whether one review speaks after another by the same reviewer; at the same time, a change request does. */
function speaksAfter(review: LocalReview, other: LocalReview): boolean {
  const order = Date.parse(review.reportedAt) - Date.parse(other.reportedAt);
  return order > 0 || (order === 0 && isChangeRequest(review));
}

/** The latest of the reviews by each reviewer. */
function latestByReviewer(reviews: readonly LocalReview[]): LocalReview[] {
  const latest = new Map<string, LocalReview>();
  for (const review of reviews) {
    const held = latest.get(review.reviewer);
    if (held === undefined || speaksAfter(review, held)) {
      latest.set(review.reviewer, review);
    }
  }
  return [...latest.values()];
}

/** The latest bound local review by each reviewer: the one that speaks for that reviewer. */
export function speakingLocalReviews(reading: PrStateReading): LocalReview[] {
  return latestByReviewer(boundLocalReviews(reading));
}

/**
 * The change requests that block, one for each reviewer that has not
 * reviewed the head since: a change request on any commit, one a rewritten
 * history dropped included, is ended only by a later review of the head by
 * the same reviewer. That review then speaks, and blocks if it is itself a
 * change request.
 */
export function blockingLocalReviews(reading: PrStateReading): LocalReview[] {
  const { reviews, dropped } = reading.localReviews;
  const requests = [...reviews, ...dropped].filter(isChangeRequest);
  return latestByReviewer([...boundLocalReviews(reading), ...requests]).filter(isChangeRequest);
}

/** A local review, in words for the evidence. */
export function localReviewLine(review: LocalReview): string {
  return `local review by ${review.reviewer}: ${review.verdict} on ${review.commitOid.slice(0, 12)} (comment ${review.id})`;
}
