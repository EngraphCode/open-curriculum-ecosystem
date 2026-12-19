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
import { roundAwaiter, type RoundRequest } from './round-requests.js';
import { isScopeDeclaredSkip, isSkipMarker } from './skip-markers.js';
import { isVendorErrorReview, vendorErrorNote } from './vendor-error-reviews.js';

/** One review from the full paginated harvest (`reviews` connection). */
export interface HarvestedReview {
  readonly author: string;
  /** `APPROVED` | `CHANGES_REQUESTED` | `COMMENTED` | `DISMISSED` | … */
  readonly state: string;
  readonly body: string;
  /** Empty when gh omits the reviewed commit. */
  readonly commitOid: string;
  readonly submittedAt: string;
}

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
}

/**
 * Ten minutes: how long `merge-bot merge --no-review-reason-file` holds after
 * a pull request is marked ready or its checks go green (`merge-no-review.ts`).
 */
export const QUIET_WINDOW_MS = 10 * 60 * 1000;

// A PENDING (draft, unsubmitted) review has not landed: it must neither
// satisfy a leg nor act as a skip marker.
export function hasLanded(review: HarvestedReview): boolean {
  return review.state !== 'PENDING';
}

// Signed self-authored disposition replies posted through the shared owner
// credential carry the PDR-027 identity-tuple signature ("— <name> (<hex6>)")
// on their FINAL line; they are not review evidence and must not pollute the
// expected-reviewer set. The check is two linear probes, not one ambiguous
// regex (S8786 backtracking).
// The canonical parenthesised field is the BARE session_id_prefix (the join
// key — pr-lifecycle SKILL); the optional `-hex3` arm additionally tolerates
// the MCP-145 display token a seat may paste from a rendered surface (the id
// tail can be uppercase: stored ids are lowercase but externally-parsed
// blocks are rendered verbatim). The prefix arm deliberately stays exactly
// six lowercase hex and is NEVER widened toward the schema-unbounded prefix
// domain: a false POSITIVE here is silently destructive — it removes the
// reply from body-tally evidence (settlement.ts) and, most dangerously,
// drops its author from the expected-reviewer set (expected-reviewers.ts),
// which can settle a round without a real reviewer — while a false NEGATIVE
// costs one extra expected reviewer and one wrong body-tally evidence line —
// so the ratified non-hex, uppercase-prefix, and hyphen-bearing-prefix rows
// (the 2a token table in tests/collaboration-state/visual-disambiguator.unit.test.ts) are
// deliberate non-matches, and this stays a predicate, never an extractor
// (the token is non-injective; no decode of it can be correct). Reviewer-leg
// SATISFACTION is deliberately unfiltered: a signed self-reply by an
// expected reviewer still satisfies that leg — the exclusion binds only the
// body tally and the expected set.
const SIGNATURE_SUFFIX = /\([0-9a-f]{6}(?:-[0-9a-fA-F]{3})?\)$/u;

export function isSignedSelfReply(body: string): boolean {
  const lastLine = (body.trimEnd().split('\n').at(-1) ?? '').trim();
  return lastLine.startsWith('—') && SIGNATURE_SUFFIX.test(lastLine);
}

/**
 * A tip no review is in progress on, for a reviewer whose review is already
 * in: the reviewer has reviewed an earlier commit of this pull request, and
 * no round is asked of them since that review: not a pending request GitHub
 * lists, and not a round asked at or after the standing review landed, read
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
  reviewer: string,
  tipBound: readonly HarvestedReview[],
  awaits: (review: { readonly submittedAt: string }) => boolean,
): ReviewerLeg | undefined {
  // An empty-bodied review bound to the tip is a thread reply's artefact and
  // says nothing about the tip; any other body is the reviewer's word on it.
  if (tipBound.some(hasBody)) {
    return undefined;
  }
  const standing = input.reviews
    .filter(
      (review) =>
        normaliseLogin(review.author) === normaliseLogin(reviewer) &&
        hasLanded(review) &&
        isSubstantive(review) &&
        !isVendorErrorReview(review.body) &&
        review.commitOid !== '',
    )
    .sort((left, right) => left.submittedAt.localeCompare(right.submittedAt))
    .at(-1);
  if (standing === undefined || awaits(standing)) {
    return undefined;
  }
  return {
    reviewer,
    state: 'UNOWED',
    detail: `not owed on this tip: reviewed an earlier commit of this pull request (${standing.commitOid.slice(0, 9)}) and no round is asked of it since; request a review when one of this tip is wanted`,
  };
}

// An EMPTY body says nothing, so it satisfies no leg: the API creates a review
// with an empty body under the REPLIER's identity for every thread reply. The
// pr-lifecycle SKILL item 3 carries the rule and its recorded instances.
function isSubstantive(review: HarvestedReview): boolean {
  return hasBody(review) && !isSkipMarker(review.body);
}

function hasBody(review: HarvestedReview): boolean {
  return review.body.trim() !== '';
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
  const awaits = roundAwaiter(reviewer, input.reviewRequests, input.roundRequests);
  const bound = own.filter((review) => reviewBinds(review, input));
  const tipBound = standingReviews(bound, input, awaits);
  const note = emptyBodyNote(tipBound) + vendorErrorNote(tipBound.map((review) => review.body));
  const reviewed = tipBound.filter((review) => !isVendorErrorReview(review.body));
  const substantive = reviewed.filter(isSubstantive);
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
  const unowed = unowedOnLaterTip(input, reviewer, tipBound, awaits);
  if (unowed !== undefined) {
    return unowed;
  }
  return unservedLeg({ input, reviewer, reviewed, own, awaits, note });
}

/**
 * A leg no substantive review serves: OWED while a review requested of the
 * reviewer is unfinished (`request-ends.ts`), else SKIPPED as unanswered: a
 * review is to be requested again.
 */
function unservedLeg(leg: {
  readonly input: ComputeReviewerLegsInput;
  readonly reviewer: string;
  readonly reviewed: readonly HarvestedReview[];
  readonly own: readonly HarvestedReview[];
  readonly awaits: ReturnType<typeof roundAwaiter>;
  readonly note: string;
}): ReviewerLeg {
  const { input, reviewer, reviewed, own, awaits, note } = leg;
  const unbound = unboundNote(own.filter(hasBody), input, awaits);
  const unfinished = unfinishedRequest({ ...input, reviewer, answers: own.filter(hasBody) });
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
