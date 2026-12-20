import { readCompletionComments } from './completion-comments.js';
import { allReviews } from './completion-evidence.js';
import type { ContentLeg } from './content-binding.js';
import { expectedReviewersOf } from './expected-reviewers.js';
import { CODEX_CONNECTOR_LOGIN, normaliseLogin } from './logins.js';
import { readLocalReviews } from './local-reviews.js';
import { hasLanded } from './reviewer-legs.js';
import type { Dismissal } from './dismissals.js';
import { withoutCodeOwnerRequests } from './code-owner-requests.js';
import { commentRequests } from './round-requests.js';
import type { ReviewConfiguration } from './review-configuration.js';
import type { HarvestedComment } from './state-conversation.js';
import type { ParsedStateView } from './state-fields.js';
import type { PrStateReading } from './state-types.js';

/**
 * The composition of `pr state`'s compound reading from its gh legs, apart
 * from the IO that fetches them (`state-gh.ts`).
 *
 * @packageDocumentation
 */

export interface ComposeReadingInput {
  readonly view: ParsedStateView;
  readonly comments: readonly HarvestedComment[];
  readonly commits: readonly string[];
  readonly requests: PrStateReading['roundRequests'];
  /**
   * The reviewers GitHub has a pending request of because the code-owners
   * file names them (`code-owner-requests.ts`): no round, and they hold nothing.
   */
  readonly codeOwnerRequests: readonly string[];
  readonly reviewThreads: PrStateReading['reviewThreads'];
  readonly reviews: PrStateReading['reviews'];
  /** The login the reviews were read as (`review-harvest.ts`). */
  readonly viewer: string;
  /** Each review dismissed, with its state before (`dismissals.ts`). */
  readonly dismissals: readonly Dismissal[];
  readonly reviewRuns: PrStateReading['reviewRuns'];
  /** The base branch's automatic-review configuration, read with the reading. */
  readonly reviewConfiguration: ReviewConfiguration;
  readonly readContent: (reviewedOids: readonly string[]) => ContentLeg;
  /** The tool's own account, whose comments are read as local reviews; null reads none. */
  readonly localReviewAccount: string | null;
}

/** Each dismissed review with the state the timeline says it had before its dismissal. */
function withDismissals(
  reviews: PrStateReading['reviews'],
  dismissals: readonly Dismissal[],
): PrStateReading['reviews'] {
  const before = new Map(
    dismissals.map((dismissal) => [dismissal.reviewId, dismissal.previousState]),
  );
  return reviews.map((review) => {
    const previous = review.id === undefined ? undefined : before.get(review.id);
    return review.state === 'DISMISSED' && previous !== undefined
      ? { ...review, dismissedFrom: previous }
      : review;
  });
}

/**
 * Compose the reading. A pending request GitHub made for a code owner is set
 * aside first, from the pending lists and from the rounds read in the
 * history (`code-owner-requests.ts`): it is not a round, and it holds
 * nothing. A seat's request of the same reviewer that follows a removal of
 * them is a round. Once answered or removed
 * it is not pending, and that reviewer's review is read as any other. The
 * rounds asked resolve next, then the reviewers the
 * pull request shows (`expected-reviewers.ts`), the review connector among
 * them once it has commented, and the completion comments are read against
 * that set: a comment by any other author reads as no review. The local
 * reviews are read from the tool's own account alone, and the commits they
 * name are read for content beside the reviews', so a sync binds them too.
 */
export function composeReading(input: ComposeReadingInput): PrStateReading {
  const reviews = withDismissals(input.reviews, input.dismissals);
  const codeOwners = new Set(input.codeOwnerRequests.map((login) => normaliseLogin(login)));
  const asked = (login: string): boolean => !codeOwners.has(normaliseLogin(login));
  const view = {
    ...input.view,
    reviewRequests: input.view.reviewRequests.filter(asked),
    teamRequests: input.view.teamRequests.filter(asked),
  };
  const codeOwnerReading = withoutCodeOwnerRequests(input.requests, codeOwners);
  const roundRequests = [...codeOwnerReading.rounds, ...commentRequests(input.comments)];
  const connectorCommented = input.comments.some(
    (comment) => normaliseLogin(comment.author) === CODEX_CONNECTOR_LOGIN,
  );
  const expectedReviewers = expectedReviewersOf({
    author: view.author,
    pending: view.reviewRequests,
    rounds: roundRequests,
    connectors: connectorCommented ? [CODEX_CONNECTOR_LOGIN] : [],
    reviews,
    viewer: input.viewer,
  });
  const completionComments = readCompletionComments({
    comments: input.comments,
    commits: input.commits,
    reviewers: expectedReviewers,
  });
  const landed = allReviews({ reviews, completionComments }).filter(hasLanded);
  const localReviews = readLocalReviews({
    comments: input.comments,
    commits: input.commits,
    headRefOid: input.view.headRefOid,
    account: input.localReviewAccount,
  });
  const reviewedOids = [...landed, ...localReviews.reviews].map((review) => review.commitOid);
  return {
    ...view,
    reviewThreads: input.reviewThreads,
    reviews,
    viewer: input.viewer,
    roundRequests,
    setAsideRequests: codeOwnerReading.setAside,
    completionComments,
    localReviews,
    reviewRuns: input.reviewRuns,
    reviewConfiguration: input.reviewConfiguration,
    expectedReviewers,
    content: input.readContent(reviewedOids),
  };
}
