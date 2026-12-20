import { setAsideLine } from './code-owner-requests.js';
import { reviewConfigurationEvidence } from './review-configuration.js';
import { runsEvidence } from './run-evidence.js';
import type { PrStateReading } from './state-types.js';

/**
 * The evidence lines every reviewer-leg verdict carries about the reading it
 * was made from: that it read no local review, when it was told no bot
 * identity (`pr state`); the review configuration read with it; and the run
 * surface's gaps. One owner, so a settled verdict and a blocked one name the
 * same grounds the same way.
 *
 * @packageDocumentation
 */

/** The notice a reading told no bot identity carries: it read no local review. */
const LOCAL_REVIEWS_UNREAD =
  'local reviews are not read here (no bot identity is known to this reading); merge-bot merge reads them';

/**
 * The local reviews' notice, the requests set aside, the configuration and
 * the run surface, on every reviewer-leg verdict.
 */
export function readingEvidence(reading: PrStateReading): string[] {
  return [
    ...(reading.localReviews.account === null ? [LOCAL_REVIEWS_UNREAD] : []),
    ...reading.setAsideRequests.map(setAsideLine),
    reviewConfigurationEvidence(reading.reviewConfiguration),
    ...runsEvidence(reading),
  ];
}

/** The first line of a SETTLE-READY verdict. */
export const SETTLED_LEAD = 'every expected reviewer leg settled; no requested review unfinished';
