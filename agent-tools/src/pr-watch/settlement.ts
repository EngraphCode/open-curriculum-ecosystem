import { changeRequestVerdict } from './change-requests.js';
import { computeReviewerLegs, hasLanded } from './reviewer-legs.js';
import { isSignedSelfReply } from './signed-self-reply.js';
import type { ReviewerLeg } from './reviewer-legs.js';
import { mostBlockingLeg } from './most-blocking-leg.js';
import type { BlockingLegVerdict } from './most-blocking-leg.js';
import { readingEvidence, SETTLED_LEAD } from './settlement-evidence.js';
import {
  allReviews,
  completionRefusals,
  noticeEvidence,
  transportEvidence,
  refusalDecides,
} from './completion-evidence.js';
import type { CompletionRefusal } from './completion-evidence.js';
import { bindingNote, reviewBinds } from './content-binding.js';
import { liveRunVerdict, teamRequestVerdict, unreadRunsVerdict } from './live-run-verdict.js';
import { localReviewBlock, noReviewerVerdict } from './local-review-verdict.js';
import { liveRunReviewers } from './run-evidence.js';
import type { PrStateReading, PrVerdict } from './state-types.js';
import { isVendorErrorReview } from './vendor-error-reviews.js';

/**
 * The reviewer-leg and settlement half of the `pr state` verdict (SKILL items
 * 3–4): per-expected-reviewer legs over BOTH transports of a reviewer's
 * result (the review object and the completion comment), the most-blocking
 * OWED leg, and the settled path: a round whose every leg is settled, with no
 * requested review unfinished, no review run live and the review runs read
 * in full, is ready.
 */

function legLine(leg: ReviewerLeg): string {
  return `${leg.reviewer}: ${leg.state} — ${leg.detail}`;
}

// SKILL item 2: findings count from BOTH harvest surfaces — review threads
// AND review bodies bound to the tip; a summary-only review carrying findings
// in its body otherwise never enters the round count. The instrument cannot
// classify prose as findings (a CLEAN Copilot round also posts a non-empty
// summary body — refusing settlement on body PRESENCE would deadlock every
// landing), so settlement stays leg-driven and the evidence hands the reader
// the exact body-tally inputs instead.
// Findings arrive on the review object; a completion comment carries none to
// tally (a summary's completed row says a review ran, and any findings it
// filed are review objects).
function bodyTallyEvidence(reading: PrStateReading): string[] {
  return reading.reviews
    .filter((review) => reviewBinds(review, reading))
    .filter((review) => hasLanded(review) && !isSignedSelfReply(review.body))
    .filter((review) => review.body.trim() !== '' && !isVendorErrorReview(review.body))
    .map(
      (review) =>
        `tip-bound review body present: ${review.author} (${review.state})${bindingNote([review], reading)} — tally body findings (SKILL item 2) before reading this round as zero-finding`,
    );
}

function settledVerdict(input: {
  readonly reading: PrStateReading;
  readonly legs: readonly ReviewerLeg[];
}): PrVerdict {
  const { reading, legs } = input;
  const shared = [
    ...legs.map((leg) => legLine(leg)),
    ...transportEvidence(reading),
    ...noticeEvidence(reading),
    ...bodyTallyEvidence(reading),
    ...readingEvidence(reading),
  ];
  const skipped = skippedRoundVerdict(legs, shared);
  if (skipped !== undefined) {
    return skipped;
  }
  return { state: 'SETTLE-READY', evidence: [SETTLED_LEAD, ...shared] };
}

/**
 * A settled round carrying SKIPPED legs is classified STRUCTURALLY on the
 * skip reason: quota skips take the owner-ruled QUOTA-SKIPPED state, and
 * unanswered legs take SETTLED-NO-REVIEW — a watch ends on it, and it never
 * launders "nobody reviewed" into merge-eligibility (security D1,
 * 2026-08-06); a review is requested again.
 */
function skippedRoundVerdict(
  legs: readonly ReviewerLeg[],
  shared: readonly string[],
): PrVerdict | undefined {
  if (legs.some((leg) => leg.state === 'SKIPPED' && leg.skipReason === 'quota')) {
    return {
      state: 'QUOTA-SKIPPED',
      evidence: [
        'round settled with a quota-skipped reviewer leg (owner ruling 2026-07-21)',
        ...shared,
      ],
    };
  }
  const unanswered = legs
    .filter((leg) => leg.state === 'SKIPPED' && leg.skipReason === 'unanswered')
    .map((leg) => leg.reviewer);
  if (unanswered.length > 0) {
    return {
      state: 'SETTLED-NO-REVIEW',
      evidence: [
        `round settled with no review of this tip: ${unanswered.join(', ')} did not review this tip — request a review again; not merge-eligible for a code-class pull request`,
        ...shared,
      ],
    };
  }
  return undefined;
}

/** What holds a round with no leg owed: a live review run, then a team's pending request. */
function heldVerdict(reading: PrStateReading, legs: readonly ReviewerLeg[]): PrVerdict | undefined {
  return liveRunVerdict(reading, legs) ?? teamRequestVerdict(reading, legs);
}

/**
 * A reviewer's change request decides first; a local review's block standing
 * with it is named beside it, so clearing one does not reveal the other late.
 */
function changeBlock(
  changes: PrVerdict | undefined,
  local: PrVerdict | undefined,
): PrVerdict | undefined {
  if (changes === undefined || local?.state !== 'CHANGES-REQUESTED') {
    return changes ?? local;
  }
  const [lead = '', ...rest] = changes.evidence;
  const [localLead = '', ...localRest] = local.evidence;
  return {
    state: changes.state,
    evidence: [...new Set([lead, localLead, ...rest, ...localRest])],
  };
}

/**
 * What decides before any leg is read: a change request, a reviewer's or a
 * local review's; then, with no reviewer expected, a run in flight or a team
 * asked (the first review in progress), otherwise the local reviews.
 */
function verdictBeforeLegs(reading: PrStateReading): PrVerdict | undefined {
  const block = changeBlock(changeRequestVerdict(reading), localReviewBlock(reading));
  if (block !== undefined || reading.expectedReviewers.length > 0) {
    return block;
  }
  return heldVerdict(reading, []) ?? noReviewerVerdict(reading);
}

/** Resolve the reviewer-leg half of the verdict for an otherwise-green PR. */
export function reviewerLegVerdict(reading: PrStateReading): PrVerdict {
  const before = verdictBeforeLegs(reading);
  if (before !== undefined) {
    return before;
  }
  const legs = computeReviewerLegs({
    headRefOid: reading.headRefOid,
    content: reading.content,
    expectedReviewers: reading.expectedReviewers,
    reviews: allReviews(reading),
    reviewRequests: reading.reviewRequests,
    roundRequests: reading.roundRequests,
    namedChecks: reading.namedChecks,
    notices: reading.completionComments.notices,
    viewer: reading.viewer,
  });
  const blocking = mostBlockingLeg({ legs, liveRunReviewers: liveRunReviewers(reading) });
  // An expected reviewer's comment that fails a precondition, on a leg the
  // tip has not answered, is a near-miss the verdict quotes rather than
  // reading as silence. It decides the verdict when the round is otherwise
  // settled or when it is the blocking reviewer's; a live run outranks it.
  const refusals = completionRefusals(reading, legs);
  if (refusalDecides(blocking, refusals)) {
    return unclassifiedVerdict(reading, legs, refusals);
  }
  if (blocking.kind === 'settled') {
    return (
      heldVerdict(reading, legs) ??
      unreadRunsVerdict(reading, legs) ??
      settledVerdict({ reading, legs })
    );
  }
  return blockedVerdict({ reading, legs, blocking, refusals });
}

function unclassifiedVerdict(
  reading: PrStateReading,
  legs: readonly ReviewerLeg[],
  refusals: readonly CompletionRefusal[],
): PrVerdict {
  return {
    state: 'UNCLASSIFIED-EVIDENCE',
    evidence: [
      ...refusals.map((refusal) => refusal.line),
      ...legs.map((leg) => legLine(leg)),
      ...transportEvidence(reading),
      ...noticeEvidence(reading),
      ...readingEvidence(reading),
    ],
  };
}

function blockedVerdict(input: {
  readonly reading: PrStateReading;
  readonly legs: readonly ReviewerLeg[];
  readonly blocking: Exclude<BlockingLegVerdict, { kind: 'settled' }>;
  readonly refusals: readonly CompletionRefusal[];
}): PrVerdict {
  const { reading, legs, blocking, refusals } = input;
  const lead =
    blocking.kind === 'WAITING-REVIEW-REQUESTED'
      ? `a review requested of ${blocking.reviewer} is unfinished`
      : `a review run of ${blocking.reviewer} is live`;
  return {
    state: blocking.kind,
    evidence: [
      `most blocking reviewer leg: ${blocking.reviewer}`,
      lead,
      ...legs.filter((leg) => leg.state === 'OWED').map((leg) => legLine(leg)),
      ...transportEvidence(reading),
      ...noticeEvidence(reading),
      ...refusals.map((refusal) => refusal.line),
      ...readingEvidence(reading),
    ],
  };
}
