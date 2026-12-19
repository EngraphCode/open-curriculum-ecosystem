import { reviewCheckOf } from './request-ends.js';
import type { PrStateReading } from './state-types.js';

/**
 * The review runs as the settlement half reads them: the typed
 * degradation's evidence line, and which reviewers have a run seen live.
 */

export function runsEvidence(reading: PrStateReading): string[] {
  if (reading.reviewRuns.kind === 'unavailable') {
    return [`review-run liveness unavailable: ${reading.reviewRuns.reason}`];
  }
  return reading.reviewRuns.note === undefined ? [] : [reading.reviewRuns.note];
}

/**
 * Whether the review runs were read in full: listed, with no list window
 * filled and no live run's view unread. Only then can the reading show that
 * no review run is in flight.
 */
export function runsReadInFull(reading: PrStateReading): boolean {
  return reading.reviewRuns.kind === 'read' && reading.reviewRuns.truncated !== true;
}

/** Whether a review run scoped to the pull request is in flight. */
export function hasLiveReviewRun(reading: PrStateReading): boolean {
  return (
    reading.reviewRuns.kind === 'read' &&
    reading.reviewRuns.runs.some((run) => run.completedAt === null)
  );
}

/**
 * The reviewers whose review run the pull request shows live: every pending
 * request while a `gh agent-task` run is in flight (the runs carry no
 * reviewer identity, so a live PR-scoped run backs the legs of reviewers
 * with an outstanding request and cannot say which of them it serves); a
 * reviewer whose review check on the tip is queued or running
 * (`request-ends.ts`); and a reviewer whose summary's Code Review row reads
 * running (`completion-comments.ts` refuses it as a report by name).
 */
export function liveRunReviewers(reading: PrStateReading): readonly string[] {
  const agentTask = hasLiveReviewRun(reading) ? reading.reviewRequests : [];
  const checking = reading.expectedReviewers.filter(
    (reviewer) => reviewCheckOf(reviewer, reading.namedChecks)?.bucket === 'pending',
  );
  const summarising = reading.completionComments.refused
    .filter((comment) => comment.precondition === 'names a code review still running')
    .map((comment) => comment.author);
  return [...agentTask, ...checking, ...summarising];
}
