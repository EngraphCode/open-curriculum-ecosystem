import { REQUEST_A_REVIEW, reviewsByOthers } from './expected-reviewers.js';
import { BLOCKING_VERDICT } from './local-review-format.js';
import { boundLocalReviews, localReviewLine, speakingLocalReviews } from './local-review-legs.js';
import type { LocalReview, RefusedLocalReview } from './local-reviews.js';
import { liveRunVerdict } from './live-run-verdict.js';
import { readingEvidence } from './settlement-evidence.js';
import { openStartCue } from './start-cue.js';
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
 *   stop a deliberate one, which the quoted evidence shows. A local review
 *   of a commit a rewritten history dropped binds nothing and decides
 *   nothing, as a push unbinds any review.
 * - Among the local reviews that bind the head (exactly, or by content), the
 *   latest by each reviewer speaks for that reviewer; at the same time, a
 *   change request speaks. A reviewer whose latest bound review states
 *   CHANGES REQUESTED blocks the merge as CHANGES-REQUESTED, and any one
 *   reviewer blocking blocks it. A push after it unbinds it, as it unbinds
 *   any review. A block guards against accident, not against the poster:
 *   whoever holds the bot's credentials can post a later review.
 * - With no reviewer shown on the pull request (no bot requested or asked
 *   for a round, no connector comment, no review), a local review that binds
 *   the head settles the pull request. With no automatic reviewer configured
 *   on the base branch it settles at once, with no quiet window: there is
 *   nothing to wait for. Where one is configured, or the configuration could
 *   not be read, it holds one quiet window after the pull request was last
 *   marked ready or went green, as a merge with no review does, since an
 *   automatic review can have started and not show yet; where the checks
 *   are green and the reading holds no time for it, and no ready event
 *   falls within the window, no cue is open and it settles. A live review run
 *   holds it, and so does a run surface not read in full, since the missing
 *   run may be a review in progress. So does a review on GitHub that the
 *   reviewer set leaves out (an approval or a change request with an empty
 *   body, a comment on a line, a review by a deleted account): it is read
 *   and dealt with, never settled over. A review that arrives later is
 *   surveyed at the next checkpoint: the measured state decides.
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

/**
 * The verdict the local reviews decide on any pull request, whoever else
 * reviews it: a refusal no later bound review by its reviewer answers, or a bound change
 * request that speaks for its reviewer.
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
  const requested = speakingLocalReviews(reading).filter(
    (review) => review.verdict === BLOCKING_VERDICT,
  );
  if (requested.length > 0) {
    return {
      state: 'CHANGES-REQUESTED',
      evidence: [
        ...requested.map(
          (review) =>
            `${localReviewLine(review)} — the latest by ${review.reviewer} bound to the head`,
        ),
        ...readingEvidence(reading),
      ],
    };
  }
  return undefined;
}

/**
 * Whether an automatic reviewer can have started and not show yet. With no
 * automatic reviewer configured on the base branch (the configuration read,
 * and absent) there is nothing to wait for. Where one is configured, or the
 * configuration could not be read, the local review holds one quiet window
 * after the pull request was last marked ready or went green
 * (`start-cue.ts`), as a merge with no review does.
 *
 * @returns the waiting verdict's state and lead, or the words that say why
 *   the settlement need not wait
 */
function automaticReviewHold(
  reading: PrStateReading,
  now: string,
): Pick<PrVerdict, 'state' | 'evidence'> | string {
  const configuration = reading.reviewConfiguration;
  if (configuration.kind === 'absent') {
    return 'no automatic reviewer is configured on the base branch — no quiet window';
  }
  const cue = openStartCue(reading, now);
  if (cue === undefined) {
    return reading.checksGreenAt === null
      ? 'the reading holds no time for the checks going green, and no ready event falls within the last quiet window'
      : 'no ready event and no checks going green fall within the last quiet window';
  }
  const why =
    configuration.kind === 'configured'
      ? 'an automatic reviewer is configured on the base branch'
      : "the base branch's review configuration could not be read";
  return {
    state: 'SETTLING-QUIET-WINDOW',
    evidence: [
      `a local review binds the head, but ${why}: an automatic review can have started and not show yet; the pull request ${cue.what} at ${cue.at}, so the local review settles it after ${cue.passesAt ?? 'a time that could not be read'}`,
    ],
  };
}

/**
 * The verdict of a pull request no reviewer on GitHub shows, settled on its
 * local reviews.
 *
 * @returns SETTLE-READY when a local review binds the head, no review run
 *   is live or unread, and no automatic reviewer can have started unseen;
 *   the waiting verdict when one may be; `undefined` when no local review
 *   binds the head
 */
function localReviewSettlement(reading: PrStateReading, now: string): PrVerdict | undefined {
  const bound = speakingLocalReviews(reading);
  if (bound.length === 0) {
    return undefined;
  }
  const live = liveRunVerdict(reading, []);
  if (live !== undefined) {
    return live;
  }
  const others = [
    ...new Set(reviewsByOthers(reading.author, reading.reviews).map((r) => r.author)),
  ];
  if (others.length > 0) {
    return {
      state: 'UNCLASSIFIED-EVIDENCE',
      evidence: [
        `a local review binds the head, but the pull request carries a review on GitHub that the reviewer set leaves out, by ${others.join(', ')} (an empty-bodied approval or change request, a comment on a line, or a review by a deleted account): read it and deal with it; a local review does not settle over it; ${REQUEST_A_REVIEW}`,
        ...bound.map(localReviewLine),
        ...readingEvidence(reading),
      ],
    };
  }
  if (reading.reviewRuns.kind !== 'read' || reading.reviewRuns.truncated === true) {
    return {
      state: 'SILENT-WAIT-RUNS-UNREADABLE',
      evidence: [
        'a local review binds the head, but the review runs were not read in full: a review in progress cannot be ruled out',
        ...bound.map(localReviewLine),
        ...readingEvidence(reading),
      ],
    };
  }
  const automatic = automaticReviewHold(reading, now);
  if (typeof automatic !== 'string') {
    return {
      ...automatic,
      evidence: [...automatic.evidence, ...bound.map(localReviewLine), ...readingEvidence(reading)],
    };
  }
  return {
    state: 'SETTLE-READY',
    evidence: [
      `local review leg bound to the head; no reviewer on GitHub is requested, asked or reviewing, no review run is live, and ${automatic}`,
      ...bound.map(localReviewLine),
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
 * The verdict of a pull request no reviewer on GitHub shows: settled on a
 * local review that binds the head; else a run in flight before anyone has
 * reviewed, which is the first review in progress; else no review.
 */
export function noReviewerVerdict(reading: PrStateReading, now: string): PrVerdict {
  return (
    localReviewSettlement(reading, now) ?? liveRunVerdict(reading, []) ?? noReviewVerdict(reading)
  );
}
