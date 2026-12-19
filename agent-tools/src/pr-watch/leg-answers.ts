import { normaliseLogin } from './logins.js';
import type { RoundRequest } from './round-requests.js';
import { isSignedSelfReply } from './signed-self-reply.js';
import { isSkipMarker } from './skip-markers.js';

/**
 * Which reviews serve a reviewer's leg and which answer a request of them,
 * by whose leg it is. A person's leg is one a request of a person made: any
 * landed review of theirs is their answer, a body or none (an approval, a
 * change request, line comments alone), and it satisfies the leg when bound
 * to the tip. A bot's leg is any other: only a review with a body answers,
 * and only a substantive one satisfies. On a person's leg the agent's signed
 * reply does neither: the shared owner credential posts it under a person's
 * login, and it is the agent's word, not that person's review.
 *
 * @packageDocumentation
 */

/** A review as these predicates read it: its body. */
interface Bodied {
  readonly body: string;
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
export function hasBody(review: Bodied): boolean {
  return review.body.trim() !== '';
}

// An EMPTY body says nothing, so it satisfies no bot's leg: the API creates a
// review with an empty body under the REPLIER's identity for every thread
// reply. The pr-lifecycle SKILL item 3 carries the rule and its recorded
// instances.
function isSubstantive(review: Bodied): boolean {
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
  return kind === 'person' ? !isSignedSelfReply(review.body) : isSubstantive(review);
}

/**
 * Whether a landed review answers a request of the leg's reviewer.
 *
 * @param kind - Whose leg it is.
 * @param review - A landed review by the leg's reviewer.
 */
export function answers(kind: LegKind, review: Bodied): boolean {
  return kind === 'person' ? !isSignedSelfReply(review.body) : hasBody(review);
}
