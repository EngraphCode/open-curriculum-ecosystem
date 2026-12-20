/**
 * Per-(reviewer, tip) leg computation for `pr state`, executing the
 * pr-lifecycle SKILL review-round state machine item 3 (the SKILL stays
 * canonical): each EXPECTED reviewer's leg reads SATISFIED, SKIPPED, or OWED,
 * evaluated against the FULL review harvest — never the per-author
 * `latestReviews` pointer, which moves BACKWARDS when an older-tip review job
 * completes after a newer push (the false-silent-wait class).
 *
 * The expected reviewer set is read from the pull request
 * (`expected-reviewers.ts`): the reviewers a round is asked of and the
 * authors of its reviews. No caller declares it.
 */

import { bindingNote, reviewBinds, standingReviews, unboundNote } from './content-binding.js';
import type { BindingHead } from './content-binding.js';
import { normaliseLogin } from './logins.js';
import {
  requestNote,
  unfinishedRequest,
  wasAsked,
  type NoticeTime,
  type TipCheck,
} from './request-ends.js';
import type { HarvestedReview } from './review-harvest.js';
import { roundAwaiter, type RoundRequest } from './round-requests.js';
import {
  answers,
  changeRequestStands,
  hasBody,
  legKind,
  serves,
  type LegKind,
} from './leg-answers.js';
import { isScopeDeclaredSkip, isSkipMarker } from './skip-markers.js';
import { isVendorErrorReview, vendorErrorNote } from './vendor-error-reviews.js';

/**
 * One expected reviewer's leg for the current tip. A SKIPPED leg carries its
 * reason STRUCTURALLY — settlement classifies on `skipReason`, never on the
 * prose `detail` (security D1, 2026-08-06): a quota skip is an owner-ruled
 * settled state, while an unanswered leg means THAT expected reviewer did not
 * review this tip and no review of it is under way, so it must never read
 * merge-eligible — other legs in the same round may well be SATISFIED.
 */
export type ReviewerLeg =
  | {
      readonly reviewer: string;
      /** UNOWED: the reviewer reviewed an earlier commit and no round is asked of them on this tip. */
      readonly state: 'SATISFIED' | 'OWED' | 'UNOWED';
      readonly detail: string;
    }
  | {
      readonly reviewer: string;
      readonly state: 'SKIPPED';
      readonly skipReason: 'quota' | 'unanswered';
      readonly detail: string;
    };

export interface ComputeReviewerLegsInput extends BindingHead {
  readonly expectedReviewers: readonly string[];
  readonly reviews: readonly HarvestedReview[];
  readonly reviewRequests: readonly string[];
  /** Every round asked of a reviewer, from the pull request's history (`round-requests.ts`). */
  readonly roundRequests: readonly RoundRequest[];
  /** The tip's checks with their completion times: a reviewer's review check ends a round asked of it. */
  readonly namedChecks: readonly TipCheck[];
  /** The vendors' notices about their own service: a notice ends a round asked of its author before it. */
  readonly notices: readonly NoticeTime[];
  /** The login the reading runs as: the shared credential (`person-word.ts`). */
  readonly viewer: string;
}

// A PENDING (draft, unsubmitted) review has not landed: it must neither
// satisfy a leg nor act as a skip marker.
export function hasLanded(review: HarvestedReview): boolean {
  return review.state !== 'PENDING';
}

/**
 * A tip no review is in progress on, for a reviewer whose review is already
 * in: the reviewer has reviewed an earlier commit of this pull request, and
 * no round is asked of them since that review: not a pending request GitHub
 * lists, and not a round asked after the standing review landed, read
 * from the pull request's history (`round-requests.ts`), since this estate's
 * pending-request surface never lists a bot. The leg then settles as UNOWED:
 * one review of any commit meets the rule that a pull request is reviewed,
 * and a review in progress is read from a round asked, never inferred from
 * what the base branch is configured to review. A
 * review wanted on such a tip is requested, and the request makes the leg
 * owed again. Applies only to a tip the reviewer has said nothing about: any
 * body bound to this tip (a substantive review, a quota marker, an
 * unevaluable marker after a failed request) is classified by the arms built
 * for it.
 */
function unowedOnLaterTip(
  input: ComputeReviewerLegsInput,
  leg: LegReading,
  tipBound: readonly HarvestedReview[],
): ReviewerLeg | undefined {
  const { reviewer, kind, awaits } = leg;
  // On a bot's leg an empty-bodied review bound to the tip is a thread
  // reply's artefact and says nothing about the tip; any other body is the
  // reviewer's word on it. On a person's leg, a review that serves it would
  // have satisfied it, and what is left is the agent's signed reply.
  if (kind === 'bot' && tipBound.some(hasBody)) {
    return undefined;
  }
  const own = input.reviews.filter(
    (review) => normaliseLogin(review.author) === normaliseLogin(reviewer),
  );
  const standing = own
    .filter(
      (review) =>
        hasLanded(review) &&
        serves({ kind, viewer: input.viewer }, review) &&
        !isVendorErrorReview(review.body) &&
        review.commitOid !== '',
    )
    .sort((left, right) => left.submittedAt.localeCompare(right.submittedAt))
    .at(-1);
  if (standing === undefined || awaits(standing) || dismissedSince(own, standing)) {
    return undefined;
  }
  return {
    reviewer,
    state: 'UNOWED',
    detail: `not owed on this tip: reviewed an earlier commit of this pull request (${standing.commitOid.slice(0, 9)}) and no round is asked of it since; request a review when one of this tip is wanted`,
  };
}

// A review of theirs dismissed after the standing one withdraws what they
// said: the leg owes a review again.
function dismissedSince(own: readonly HarvestedReview[], standing: HarvestedReview): boolean {
  return own.some(
    (review) =>
      review.state === 'DISMISSED' && review.submittedAt.localeCompare(standing.submittedAt) > 0,
  );
}

interface LegReading {
  readonly reviewer: string;
  readonly kind: LegKind;
  readonly awaits: ReturnType<typeof roundAwaiter>;
}

// Discarded evidence is COUNTED: a predicate over a filtered set says how many
// items it filtered, or an empty set reads the same as a satisfied one.
function emptyBodyNote(tipBound: readonly HarvestedReview[]): string {
  const empties = tipBound.filter((review) => review.body.trim() === '').length;
  if (empties === 0) {
    return '';
  }
  return `; ${String(empties)} tip-bound empty-bodied review${empties === 1 ? '' : 's'} ignored (a thread reply creates one)`;
}

function legFor(input: ComputeReviewerLegsInput, reviewer: string): ReviewerLeg {
  const own = input.reviews.filter(
    (review) => normaliseLogin(review.author) === normaliseLogin(reviewer) && hasLanded(review),
  );
  const leg: LegReading = {
    reviewer,
    kind: legKind(reviewer, { requests: input.roundRequests, reviews: input.reviews }),
    awaits: roundAwaiter(reviewer, input.reviewRequests, input.roundRequests),
  };
  if (leg.kind === 'person' && changeRequestStands(own)) {
    return {
      reviewer,
      state: 'OWED',
      detail: 'a change request of theirs stands; it ends with their approval or its dismissal',
    };
  }
  const bound = own.filter((review) => reviewBinds(review, input));
  const tipBound = standingReviews(bound, leg.awaits);
  const empties = leg.kind === 'bot' ? emptyBodyNote(tipBound) : '';
  const note = empties + vendorErrorNote(tipBound.map((review) => review.body));
  const reviewed = tipBound.filter((review) => !isVendorErrorReview(review.body));
  const substantive = reviewed.filter((review) =>
    serves({ kind: leg.kind, viewer: input.viewer }, review),
  );
  if (substantive.length > 0) {
    const detail = `substantive review binds current tip${bindingNote(substantive, input)}${note}`;
    return { reviewer, state: 'SATISFIED', detail };
  }
  const quota = reviewed.filter((review) => isScopeDeclaredSkip(review.body));
  if (quota.length > 0) {
    return {
      reviewer,
      state: 'SKIPPED',
      skipReason: 'quota',
      detail: `tip-bound quota/skip marker (scope-declared; owner ruling 2026-07-21)${bindingNote(quota, input)}${note}`,
    };
  }
  const unowed = unowedOnLaterTip(input, leg, tipBound);
  if (unowed !== undefined) {
    return unowed;
  }
  return unservedLeg({ input, leg, reviewed, own, note });
}

/**
 * A leg no substantive review serves: OWED while a review requested of the
 * reviewer is unfinished (`request-ends.ts`), else SKIPPED as unanswered: a
 * review is to be requested again.
 */
function unservedLeg(unserved: {
  readonly input: ComputeReviewerLegsInput;
  readonly leg: LegReading;
  readonly reviewed: readonly HarvestedReview[];
  readonly own: readonly HarvestedReview[];
  readonly note: string;
}): ReviewerLeg {
  const { input, leg, reviewed, own, note } = unserved;
  const { reviewer, kind, awaits } = leg;
  const unbound = unboundNote(own.filter(hasBody), input, awaits);
  const answered = own.filter((review) => answers({ kind, viewer: input.viewer }, review));
  const unfinished = unfinishedRequest({ ...input, reviewer, answers: answered });
  if (unfinished !== undefined) {
    const detail = `no substantive review binds the current tip; ${requestNote(reviewer, unfinished)}`;
    return { reviewer, state: 'OWED', detail: `${detail}${unbound}${note}` };
  }
  const unevaluableMarker = reviewed.some((review) => isSkipMarker(review.body));
  const qualifier = unevaluableMarker || note !== '' ? 'substantive ' : '';
  const detail = wasAsked(reviewer, input.roundRequests)
    ? `the review requested ended with no ${qualifier}review of this tip; request a review again`
    : `no ${qualifier}review of this tip and none is requested; request a review`;
  return {
    reviewer,
    state: 'SKIPPED',
    skipReason: 'unanswered',
    detail: `${detail}${unbound}${note}`,
  };
}

/** Compute every expected reviewer's leg for the current tip, in declared order. */
export function computeReviewerLegs(input: ComputeReviewerLegsInput): ReviewerLeg[] {
  return input.expectedReviewers.map((reviewer) => legFor(input, reviewer));
}
