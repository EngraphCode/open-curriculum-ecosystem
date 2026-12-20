import { parseTimelineNodes } from './round-requests.js';

/**
 * The dismissals in a pull request's timeline: a dismissed review reads
 * `DISMISSED`, and the dismissal says what it was before.
 *
 * @packageDocumentation
 */

/** A review dismissed: which, and its state before the dismissal. */
export interface Dismissal {
  readonly reviewId: string;
  readonly previousState: string;
}

/**
 * Parse the slurped timeline harvest into its dismissals, each naming the
 * review it dismissed and that review's state before it. A dismissal of a
 * review that no longer exists names none, and is left out.
 *
 * @throws a ZodError when the input is not the expected slurped page-array shape.
 */
export function parseDismissalsHarvest(raw: unknown): Dismissal[] {
  return parseTimelineNodes(raw).flatMap((node) =>
    node.__typename === 'ReviewDismissedEvent' && node.review !== null
      ? [{ reviewId: node.review.id, previousState: node.previousReviewState }]
      : [],
  );
}
