import { normaliseLogin } from './logins.js';
import { isSignedSelfReply } from './signed-self-reply.js';

/**
 * Whether a review by a person is that person's word on the pull request.
 *
 * A person speaks by an approval or a change request, by a comment review
 * with a body, or by line comments of which one opens a thread. A comment
 * review with no body whose comments all reply is a thread reply: the API
 * makes one under the replier's login for each reply, and it says nothing of
 * the change. The agent's signed reply is the agent's word, never a
 * person's, and a signature disqualifies an approval as well.
 *
 * Seats post under the shared credential, the login the reading runs as.
 * Under it only a verdict is that person's word: a body or a line comment
 * may be a seat's, signed or not. The gate cannot tell a seat's unsigned
 * approval from the owner's; the Practice forbids a seat to give one.
 *
 * @packageDocumentation
 */

/** A review as this predicate reads it. */
export interface WordReview {
  readonly author: string;
  /** `APPROVED` | `CHANGES_REQUESTED` | `COMMENTED` | `DISMISSED` | `PENDING`. */
  readonly state: string;
  readonly body: string;
  /** Whether one of its line comments opens a thread; absent reads as none. */
  readonly opensThread?: boolean;
}

function isVerdict(review: WordReview): boolean {
  if (review.state === 'CHANGES_REQUESTED') {
    return true;
  }
  return review.state === 'APPROVED' && !isSignedSelfReply(review.body);
}

/**
 * Whether a landed review by a person is their word on the pull request.
 *
 * @param review - The review.
 * @param viewer - The login the reading runs as: the shared credential.
 */
export function isPersonsWord(review: WordReview, viewer: string): boolean {
  if (isVerdict(review)) {
    return true;
  }
  if (review.state !== 'COMMENTED' || normaliseLogin(review.author) === normaliseLogin(viewer)) {
    return false;
  }
  if (review.body.trim() !== '') {
    return !isSignedSelfReply(review.body);
  }
  return review.opensThread === true;
}
