import { normaliseLogin } from './logins.js';
import type { RoundRequest } from './round-requests.js';
import { isSignedSelfReply } from './signed-self-reply.js';
import { isSkipMarker } from './skip-markers.js';

/**
 * Which reviews serve a reviewer's leg and which answer a request of them,
 * by whose leg it is. A person's leg is one a request of a person made: a
 * landed review of theirs is their answer when it is an approval or a change
 * request, with a body or none, or a comment review with a body; it
 * satisfies the leg when bound to the tip, unless a change request of theirs
 * stands. An empty comment review answers nothing: a reply to a review
 * thread creates one under the replier's login, and the agent replies under
 * a person's login on the shared owner credential. A bot's leg is any
 * other: only a review with a body answers, and only a substantive one
 * satisfies. On a person's leg the agent's signed reply does neither: it is
 * the agent's word, not that person's review.
 *
 * @packageDocumentation
 */

/** A review as these predicates read it: its body and its state. */
interface Bodied {
  readonly body: string;
  /** `APPROVED` | `CHANGES_REQUESTED` | `COMMENTED` | `DISMISSED` | … */
  readonly state: string;
}

/** A review as the change-request reading reads it: its state, and when it landed. */
interface Decided {
  readonly state: string;
  readonly submittedAt: string;
}

/** Whose leg it is. */
export type LegKind = 'person' | 'bot';

/**
 * Whose leg the reviewer's is: a person's when a request of a person names
 * them in the pull request's history, a bot's otherwise.
 *
 * @param reviewer - The leg's reviewer.
 * @param requests - Every round asked, of any reviewer.
 */
export function legKind(reviewer: string, requests: readonly RoundRequest[]): LegKind {
  const own = normaliseLogin(reviewer);
  const person = requests.some(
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
 * the tip.
 *
 * @param kind - Whose leg it is.
 * @param review - A landed review by the leg's reviewer.
 */
export function serves(kind: LegKind, review: Bodied): boolean {
  return kind === 'person' ? isPersonsWord(review) : isSubstantive(review);
}

/**
 * Whether a landed review answers a request of the leg's reviewer.
 *
 * @param kind - Whose leg it is.
 * @param review - A landed review by the leg's reviewer.
 */
export function answers(kind: LegKind, review: Bodied): boolean {
  return kind === 'person' ? isPersonsWord(review) : hasBody(review);
}

// A person's word on the pull request: not the agent's signed reply, and not
// the empty comment review a thread reply creates.
function isPersonsWord(review: Bodied): boolean {
  if (isSignedSelfReply(review.body)) {
    return false;
  }
  return review.state !== 'COMMENTED' || hasBody(review);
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
