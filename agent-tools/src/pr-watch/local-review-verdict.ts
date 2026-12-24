import { REQUEST_A_REVIEW, reviewsByOthers } from './expected-reviewers.js';
import {
  blockingLocalReviews,
  boundLocalReviews,
  localReviewLine,
  speakingLocalReviews,
} from './local-review-legs.js';
import type { LocalReview, RefusedLocalReview } from './local-reviews.js';
import { reviewBinds } from './content-binding.js';
import type { HarvestedReview } from './review-harvest.js';
import { runsReadInFull } from './run-evidence.js';
import { readingEvidence } from './settlement-evidence.js';
import type { PrStateReading, PrVerdict } from './state-types.js';

/**
 * What the local reviews a pull request carries say of its verdict
 * (`local-reviews.ts`). Composed first by the reviewer-leg half of the
 * verdict (`settlement.ts`), so a local review that blocks is never
 * outranked by a settled round.
 *
 * - A local review the reading refused (edited, minimised, or misshapen)
 *   is quoted and decides the verdict as UNCLASSIFIED-EVIDENCE, until a
 *   local review that binds the head is posted after it by the reviewer its
 *   head names (after its edit, for an edited one; after its posting, for a
 *   minimised one, since GitHub gives no time for the hiding); where its
 *   head names no reviewer, any later local review that binds the head
 *   answers it. What the tool's own account wrote with the head is never
 *   read as silence, and that reviewer's fresh review of the head is its
 *   cure. A minimised review of an earlier commit refuses in the same way;
 *   made visible again, it is read as any review of an earlier commit. The
 *   reviewer an edited head names is the editor's text, so the rule keeps
 *   an unrelated review from answering an edit by accident and does not
 *   stop a deliberate one, which the quoted evidence shows.
 * - Among the local reviews that bind the head (exactly, or by content), the
 *   latest by each reviewer speaks for that reviewer; at the same time, a
 *   change request speaks. A reviewer whose latest bound review states
 *   CHANGES REQUESTED blocks the merge as CHANGES-REQUESTED, and any one
 *   reviewer blocking blocks it. A block guards against accident, not
 *   against the poster: whoever holds the bot's credentials can post a later
 *   review.
 * - A push does not end a change request. One on an earlier commit, or on a
 *   commit a rewritten history dropped, blocks until a later local review
 *   by the same reviewer binds the head, and that review then speaks. Any
 *   other local review that does not bind the head decides nothing.
 * - With no reviewer shown on the pull request (no bot or person requested
 *   or asked for a round, no connector comment, no review), a local review
 *   that binds the head settles the pull request. A live review run
 *   holds it, and so does a run surface not read in full, since the missing
 *   run may be a review in progress. So does a review on GitHub that the
 *   reviewer set leaves out (an approval or a change request with an empty
 *   body, a person's comment on a line, a review by a deleted account): it
 *   is read and dealt with, and no local review settles over it. One kind
 *   does not hold: a bot's comment with an empty body, once every review
 *   thread is resolved ({@link isResolvedBotComment}). A review that arrives
 *   later is surveyed at the next checkpoint: the measured state decides.
 *
 * What a program can check is that the report for this head exists on the
 * pull request unaltered and was posted by the tool's own account, not that
 * a reviewer ran. Pure.
 *
 * @packageDocumentation
 */

/** Whether a bound review answers a refusal: posted after it, by the reviewer its head names, if it names one. */
function answers(review: LocalReview, refusal: RefusedLocalReview): boolean {
  const byItsReviewer = refusal.reviewer === null || review.reviewer === refusal.reviewer;
  return byItsReviewer && Date.parse(review.reportedAt) > Date.parse(refusal.reportedAt);
}

/** The refusals no bound local review answers. */
function decidingRefusals(reading: PrStateReading): RefusedLocalReview[] {
  const bound = boundLocalReviews(reading);
  return reading.localReviews.refused.filter(
    (refusal) => !bound.some((review) => answers(review, refusal)),
  );
}

/** A refusal, in words for the evidence, naming what answers it. */
function refusalLine(refusal: RefusedLocalReview): string {
  const by = refusal.reviewer === null ? '' : ` by ${refusal.reviewer}`;
  return `local review comment ${refusal.id} by the merge tool's account refused: ${refusal.precondition} (${refusal.quote}) — a local review of the head${by} posted after it answers it`;
}

/** A change request that blocks, in words for the evidence, with what ends it. */
function changeRequestLine(review: LocalReview, reading: PrStateReading): string {
  const { reviewer } = review;
  const why = reviewBinds(review, reading)
    ? `the latest by ${reviewer} bound to the head; a later local review of the head by the same reviewer ends it`
    : `it blocks until a local review by ${reviewer} of the present head (${reading.headRefOid.slice(0, 12)}) is posted after it`;
  return `${localReviewLine(review)} — ${why}`;
}

/**
 * The verdict the local reviews decide on any pull request, whoever else
 * reviews it: a refusal no later bound review by its reviewer answers, or a
 * change request no later bound review by its reviewer ends.
 *
 * @returns the deciding verdict, or `undefined` when they decide nothing
 */
export function localReviewBlock(reading: PrStateReading): PrVerdict | undefined {
  const refused = decidingRefusals(reading);
  if (refused.length > 0) {
    return {
      state: 'UNCLASSIFIED-EVIDENCE',
      evidence: [...refused.map(refusalLine), ...readingEvidence(reading)],
    };
  }
  const requested = blockingLocalReviews(reading);
  if (requested.length > 0) {
    return {
      state: 'CHANGES-REQUESTED',
      evidence: [
        ...requested.map((review) => changeRequestLine(review, reading)),
        ...readingEvidence(reading),
      ],
    };
  }
  return undefined;
}

/**
 * Whether a review the reviewer set leaves out is a bot's comment that has
 * been dealt with, such as a code scanner's comment on a line since fixed.
 * All of these hold: GitHub's own account type says a bot wrote it (never
 * the spelling of its login); it is a comment, neither an approval, a change
 * request, a dismissed review nor a draft; its body is empty, so all it says
 * is in its threads; and every review thread on the pull request is
 * resolved. An author whose kind was not read is no bot here. A resolved
 * thread says that someone resolved it, not that the finding was fixed.
 */
function isResolvedBotComment(review: HarvestedReview, reading: PrStateReading): boolean {
  return (
    review.authorKind === 'bot' &&
    review.state === 'COMMENTED' &&
    review.body.trim() === '' &&
    reading.reviewThreads.unresolved === 0
  );
}

/** The reviews the reviewer set leaves out, by author: those that hold, and the bots' comments that do not. */
function leftOutReviews(reading: PrStateReading): {
  readonly holding: readonly string[];
  readonly resolved: readonly string[];
} {
  const others = reviewsByOthers(reading.author, reading.reviews);
  const authorsWhere = (resolved: boolean): string[] => [
    ...new Set(
      others
        .filter((review) => isResolvedBotComment(review, reading) === resolved)
        .map((review) => review.author),
    ),
  ];
  return { holding: authorsWhere(false), resolved: authorsWhere(true) };
}

/** The evidence line for the bots' comments a local review settles over; none where there are none. */
function resolvedCommentLines(authors: readonly string[]): string[] {
  return authors.length === 0
    ? []
    : [
        `the reviewer set leaves out a bot's comment by ${authors.join(', ')}; every review thread is resolved, so it does not hold the merge`,
      ];
}

/**
 * The verdict of a pull request no reviewer on GitHub shows, settled on its
 * local reviews.
 *
 * @returns SETTLE-READY when a local review binds the head, no review the
 *   set leaves out holds, and the runs were read in full; the holding
 *   verdict otherwise; `undefined` when
 *   no local review binds the head
 */
function localReviewSettlement(reading: PrStateReading): PrVerdict | undefined {
  const bound = speakingLocalReviews(reading);
  if (bound.length === 0) {
    return undefined;
  }
  const { holding, resolved } = leftOutReviews(reading);
  if (holding.length > 0) {
    return {
      state: 'UNCLASSIFIED-EVIDENCE',
      evidence: [
        `a local review binds the head, but the pull request carries a review on GitHub that the reviewer set leaves out, by ${holding.join(', ')} (an empty-bodied approval or change request, a person's comment on a line, or a review by a deleted account): read it and deal with it; a local review does not settle over it; ${REQUEST_A_REVIEW}`,
        ...bound.map(localReviewLine),
        ...readingEvidence(reading),
      ],
    };
  }
  if (!runsReadInFull(reading)) {
    return {
      state: 'UNCLASSIFIED-EVIDENCE',
      evidence: [
        'a local review binds the head, but the review runs were not read in full, so a review in progress cannot be ruled out — read the pull request again',
        ...bound.map(localReviewLine),
        ...readingEvidence(reading),
      ],
    };
  }
  return {
    state: 'SETTLE-READY',
    evidence: [
      'local review leg bound to the head; no reviewer on GitHub is requested, asked or reviewing, and no review run is live',
      ...bound.map(localReviewLine),
      ...resolvedCommentLines(resolved),
      'a local review shows that a report for this head exists unaltered, posted by the merge tool; it cannot show that the reviewer ran',
      ...readingEvidence(reading),
    ],
  };
}

// A pull request nobody has reviewed and nobody is asked to review never
// settles on its own: a review is requested, or the merge command is given
// the caller's reason for none (`merge-bot/merge-no-review.ts`). The
// set names who holds a round, so it can be empty while a review the set
// leaves out exists (`expected-reviewers.ts`, `reviewsByOthers`); the merge
// command checks for those before a reason stands in, and says what it found.
function noReviewVerdict(reading: PrStateReading): PrVerdict {
  return {
    state: 'SILENT-WAIT-NO-REVIEWER',
    evidence: [
      'no reviewer: no review with a body exists on any commit of this pull request and none is requested or in progress — request one, post a local review of the head (merge-bot pull-request local-review), or give merge-bot merge the reason this change needs none (--no-review-reason-file); a merge refused with a reason given says what stood in its way',
      ...readingEvidence(reading),
    ],
  };
}

/**
 * The verdict of a pull request no reviewer on GitHub shows and no review run
 * or team request holds (`settlement.ts`): settled on a local review that
 * binds the head; else no review.
 */
export function noReviewerVerdict(reading: PrStateReading): PrVerdict {
  return localReviewSettlement(reading) ?? noReviewVerdict(reading);
}
