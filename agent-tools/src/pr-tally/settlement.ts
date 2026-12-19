import { hasLanded } from '../pr-watch/reviewer-legs.js';
import { isSkipMarker } from '../pr-watch/skip-markers.js';
import { extractBodyFindings } from './findings.js';
import type { RecordedHarvest } from './harvest.js';

/**
 * The settlement reads the tally builder makes of a recorded head: which
 * reviews landed and which are substantive.
 */

type Review = RecordedHarvest['reviews'][number];

// The recorded review carries a nullable commit; the pr-watch predicate wants the string form.
export const landed = (review: Review): boolean =>
  hasLanded({ ...review, commitOid: review.commitOid ?? '' });

// A skip marker declares that no review occurred: it satisfies no leg and
// carries no finding prose. A structured review whose FINDING quotes the
// phrase is not a skip marker — its items prove a review occurred.
export const skipOnly = (review: Pick<Review, 'author' | 'body'>): boolean =>
  isSkipMarker(review.body) && extractBodyFindings(review).items.length === 0;

// GitHub logins are case-insensitive (the reviewer-leg comparison does the same).
export const sameLogin = (left: string, right: string): boolean =>
  left.toLowerCase() === right.toLowerCase();

// A thread's disposition is its last signed reply; failing one, the latest
// signed `thread <id>` line that collapsed a body item onto it.
