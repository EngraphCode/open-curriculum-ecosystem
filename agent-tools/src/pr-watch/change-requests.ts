import { normaliseLogin } from './logins.js';
import type { HarvestedReview } from './review-harvest.js';
import { isSignedSelfReply } from './signed-self-reply.js';
import { readingEvidence } from './settlement-evidence.js';
import type { PrStateReading, PrVerdict } from './state-types.js';

/**
 * The change requests that stand on a pull request, and the verdict they
 * give. A reviewer's opinion is their latest review whose state, or state
 * before a dismissal, is an approval or a change request. A change request
 * stands until its reviewer withdraws it: a person only by their own later
 * approval, since a dismissal may come from anyone holding the shared
 * credential; a bot or a deleted account also by its dismissal. A dismissed
 * approval brings back no earlier change request. A signed approval under
 * the shared credential is the agent's and is no opinion. A standing change request
 * holds the merge when its author is a bot, a deleted account, or a person
 * who owns, belongs to or collaborates on the repository, as GitHub's own
 * review decision counts; anyone else's is named and holds nothing.
 *
 * @packageDocumentation
 */

/** A standing change request: who made it, and when. */
interface StandingChangeRequest {
  readonly author: string;
  readonly submittedAt: string;
}

/** The standing change requests, split by whether they hold the merge. */
export interface ChangeRequestsReading {
  readonly holding: readonly StandingChangeRequest[];
  readonly notHolding: readonly StandingChangeRequest[];
}

const OPINIONS = new Set(['APPROVED', 'CHANGES_REQUESTED']);
const WRITERS = new Set(['OWNER', 'MEMBER', 'COLLABORATOR']);

/** Whether a review is the agent's approval: signed, under the shared credential. */
function isAgentsApproval(review: HarvestedReview, viewer: string): boolean {
  return (
    review.state === 'APPROVED' &&
    normaliseLogin(review.author) === normaliseLogin(viewer) &&
    isSignedSelfReply(review.body)
  );
}

/** The state a review stood at: its own, or for a dismissed one, the state before. */
function opinionOf(review: HarvestedReview): string | undefined {
  if (review.state === 'DISMISSED') {
    return review.dismissedFrom ?? 'CHANGES_REQUESTED';
  }
  return review.state;
}

/**
 * One reviewer's reviews. A person or a bot is one reviewer across their
 * reviews; each review by any other account (a deleted one reads `unknown`
 * for every deleted author) stands alone, so no one else's approval
 * withdraws it.
 */
function reviewerGroups(reviews: readonly HarvestedReview[]): HarvestedReview[][] {
  const groups = new Map<string, HarvestedReview[]>();
  const alone: HarvestedReview[][] = [];
  for (const review of reviews) {
    if (review.authorKind === 'person' || review.authorKind === 'bot') {
      const key = normaliseLogin(review.author);
      groups.set(key, [...(groups.get(key) ?? []), review]);
    } else {
      alone.push([review]);
    }
  }
  return [...groups.values(), ...alone];
}

function stands(opinion: HarvestedReview): boolean {
  if (opinion.state === 'CHANGES_REQUESTED') {
    return true;
  }
  return (
    opinion.state === 'DISMISSED' &&
    opinionOf(opinion) === 'CHANGES_REQUESTED' &&
    opinion.authorKind === 'person'
  );
}

function holds(opinion: HarvestedReview): boolean {
  return opinion.authorKind !== 'person' || WRITERS.has(opinion.association ?? '');
}

/**
 * The change requests standing on a pull request.
 *
 * @param reviews - Every landed review of the pull request, on any commit.
 * @param viewer - The login the reading runs as, the shared credential.
 */
export function standingChangeRequests(
  reviews: readonly HarvestedReview[],
  viewer: string,
): ChangeRequestsReading {
  const standing = reviewerGroups(reviews)
    .map((group) =>
      group
        .filter((review) => OPINIONS.has(opinionOf(review) ?? ''))
        .filter((review) => !isAgentsApproval(review, viewer))
        .toSorted((left, right) => left.submittedAt.localeCompare(right.submittedAt))
        .at(-1),
    )
    .filter((opinion): opinion is HarvestedReview => opinion !== undefined && stands(opinion));
  const toStanding = (opinion: HarvestedReview): StandingChangeRequest => ({
    author: opinion.author,
    submittedAt: opinion.submittedAt,
  });
  return {
    holding: standing.filter(holds).map(toStanding),
    notHolding: standing.filter((opinion) => !holds(opinion)).map(toStanding),
  };
}

function line(request: StandingChangeRequest): string {
  return `${request.author} (${request.submittedAt})`;
}

/**
 * `CHANGES-REQUESTED` when a standing change request holds the merge, read
 * before every other review verdict; otherwise nothing. It is not a wait:
 * the reviewer withdraws it, by their approval.
 *
 * @param reading - The pull request's state reading.
 */
export function changeRequestVerdict(reading: PrStateReading): PrVerdict | undefined {
  const read = standingChangeRequests(reading.reviews, reading.viewer);
  if (read.holding.length === 0) {
    return undefined;
  }
  return {
    state: 'CHANGES-REQUESTED',
    evidence: [
      `a change request stands: ${read.holding.map(line).join(', ')} — it holds the merge until its reviewer approves (a bot's or a deleted account's also ends with its dismissal)`,
      ...read.notHolding.map(
        (request) =>
          `change request that holds nothing: ${line(request)} — its author does not own, belong to or collaborate on the repository`,
      ),
      ...readingEvidence(reading),
    ],
  };
}
