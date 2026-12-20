import { reviewBinds } from './content-binding.js';
import { BLOCKING_VERDICT } from './local-review-format.js';
import type { LocalReview } from './local-reviews.js';
import type { PrStateReading } from './state-types.js';

/**
 * The local review legs of a pull request: the local reviews bound to its
 * head, and of those the one that speaks for each reviewer
 * (`local-review-verdict.ts` decides on them). Pure.
 *
 * @packageDocumentation
 */

/** The local reviews that bind the head, exactly or by content. */
export function boundLocalReviews(reading: PrStateReading): LocalReview[] {
  return reading.localReviews.reviews.filter((review) => reviewBinds(review, reading));
}

/** Whether one review speaks after another by the same reviewer; at the same time, a change request does. */
function speaksAfter(review: LocalReview, other: LocalReview): boolean {
  const order = Date.parse(review.reportedAt) - Date.parse(other.reportedAt);
  return order > 0 || (order === 0 && review.verdict === BLOCKING_VERDICT);
}

/** The latest bound local review by each reviewer: the one that speaks for that reviewer. */
export function speakingLocalReviews(reading: PrStateReading): LocalReview[] {
  const latest = new Map<string, LocalReview>();
  for (const review of boundLocalReviews(reading)) {
    const held = latest.get(review.reviewer);
    if (held === undefined || speaksAfter(review, held)) {
      latest.set(review.reviewer, review);
    }
  }
  return [...latest.values()];
}

/** A local review, in words for the evidence. */
export function localReviewLine(review: LocalReview): string {
  return `local review by ${review.reviewer}: ${review.verdict} on ${review.commitOid.slice(0, 12)} (comment ${review.id})`;
}
