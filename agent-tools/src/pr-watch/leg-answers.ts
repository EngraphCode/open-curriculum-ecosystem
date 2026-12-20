import { normaliseLogin } from './logins.js';
import { isPersonsWord, type WordReview } from './person-word.js';
import type { ReviewAuthorKind } from './review-harvest.js';
import type { RoundRequest } from './round-requests.js';
import { isSkipMarker } from './skip-markers.js';

/**
 * Which reviews serve a reviewer's leg and which answer a request of them,
 * by whose leg it is. A person's leg is a `User` account's, read from their
 * reviews, or from a request of a person when they have none: their word
 * (`person-word.ts`) answers a request of them, and satisfies the leg when
 * bound to the tip. A bot's leg is a `Bot` account's: only a review with a
 * body answers, and only a substantive one satisfies. A review by any other
 * account (a deleted one, an organisation) serves and answers nothing.
 *
 * @packageDocumentation
 */

/** A review as these predicates read it. */
interface LegReview extends WordReview {
  readonly authorKind?: ReviewAuthorKind;
}

/** A review as the change-request reading reads it: its state, and when it landed. */
interface Decided {
  readonly state: string;
  readonly submittedAt: string;
}

/** Whose leg it is. */
export type LegKind = ReviewAuthorKind;

/** Whose leg it is, and the login the reading runs as (`person-word.ts`). */
export interface LegContext {
  readonly kind: LegKind;
  readonly viewer: string;
}

/**
 * Whose leg the reviewer's is: their account type, read from a review of
 * theirs that carries it; with none, a person's when a request of a person
 * names them in the pull request's history, a bot's otherwise.
 *
 * @param reviewer - The leg's reviewer.
 * @param read - Every round asked, of any reviewer, and every review.
 */
export function legKind(
  reviewer: string,
  read: { readonly requests: readonly RoundRequest[]; readonly reviews: readonly LegReview[] },
): LegKind {
  const own = normaliseLogin(reviewer);
  const typed = read.reviews.find(
    (review) => normaliseLogin(review.author) === own && review.authorKind !== undefined,
  )?.authorKind;
  if (typed !== undefined) {
    return typed;
  }
  const person = read.requests.some(
    (request) => request.person === true && normaliseLogin(request.reviewer) === own,
  );
  return person ? 'person' : 'bot';
}

/** Whether a review carries a body. */
export function hasBody(review: { readonly body: string }): boolean {
  return review.body.trim() !== '';
}

// An EMPTY body says nothing, so it satisfies no bot's leg: the API creates a
// review with an empty body under the REPLIER's identity for every thread
// reply. The pr-lifecycle SKILL item 3 carries the rule and its recorded
// instances.
function isSubstantive(review: { readonly body: string }): boolean {
  return hasBody(review) && !isSkipMarker(review.body);
}

/**
 * Whether a landed review serves the leg: it satisfies the leg when bound to
 * the tip. A dismissed review serves no leg.
 *
 * @param leg - Whose leg it is, and the login the reading runs as.
 * @param review - A landed review by the leg's reviewer.
 */
export function serves(leg: LegContext, review: LegReview): boolean {
  if (review.state === 'DISMISSED') {
    return false;
  }
  if (leg.kind === 'person') {
    return isPersonsWord(review, leg.viewer);
  }
  return leg.kind === 'bot' && isSubstantive(review);
}

/**
 * Whether a landed review answers a request of the leg's reviewer. A
 * person's dismissed review answered the request it landed on: only an
 * approval or a change request can be dismissed.
 *
 * @param leg - Whose leg it is, and the login the reading runs as.
 * @param review - A landed review by the leg's reviewer.
 */
export function answers(leg: LegContext, review: LegReview): boolean {
  if (leg.kind === 'person') {
    return review.state === 'DISMISSED' || isPersonsWord(review, leg.viewer);
  }
  return leg.kind === 'bot' && hasBody(review);
}

/**
 * Whether a change request of the reviewer's stands: their latest approval
 * or change request is a change request. A comment review leaves it
 * standing, and a dismissed one reads `DISMISSED`, so it drops out.
 *
 * @param reviews - The reviewer's landed reviews.
 */
export function changeRequestStands(reviews: readonly Decided[]): boolean {
  const decided = reviews
    .filter((review) => review.state === 'APPROVED' || review.state === 'CHANGES_REQUESTED')
    .toSorted((left, right) => left.submittedAt.localeCompare(right.submittedAt))
    .at(-1);
  return decided?.state === 'CHANGES_REQUESTED';
}
