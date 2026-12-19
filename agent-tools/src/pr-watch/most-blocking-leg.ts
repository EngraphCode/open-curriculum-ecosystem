import { normaliseLogin } from './logins.js';
import type { ReviewerLeg } from './reviewer-legs.js';

/**
 * The fold from per-reviewer legs to the one blocking verdict (pr-lifecycle
 * SKILL item 4's gate over item 3's legs): which leg, if any, holds the
 * round. An OWED leg is a review requested and unfinished; it is waited on
 * with its run seen live, or with no run seen. A leg the tip has not
 * answered is waited on while its reviewer's run is seen live.
 *
 * @packageDocumentation
 */

/** The most blocking unresolved leg, or `settled` when nothing is OWED. */
export type BlockingLegVerdict =
  | { readonly kind: 'settled' }
  | {
      readonly kind: 'WAITING-REVIEW-REQUESTED' | 'WAITING-REVIEW-RUN-LIVE';
      readonly reviewer: string;
    };

export interface MostBlockingLegInput {
  readonly legs: readonly ReviewerLeg[];
  /** Reviewers with a review run seen live (`run-evidence.ts`). */
  readonly liveRunReviewers: readonly string[];
}

/**
 * Resolve OWED legs to the most blocking per-reviewer verdict: a requested
 * review with no run seen outranks one whose run is live, so one reviewer's
 * live run can never mask another reviewer's unfinished request. A leg the
 * tip has not answered whose reviewer has a run live is a review under way
 * that nobody asked for (Codex's own setting starts one), and holds the
 * round as a live run.
 */
export function mostBlockingLeg(input: MostBlockingLegInput): BlockingLegVerdict {
  const owed = input.legs.filter((leg) => leg.state === 'OWED');
  const live = new Set(input.liveRunReviewers.map((login) => normaliseLogin(login)));
  const requested = owed.find((leg) => !live.has(normaliseLogin(leg.reviewer)));
  if (requested !== undefined) {
    return { kind: 'WAITING-REVIEW-REQUESTED', reviewer: requested.reviewer };
  }
  const running =
    owed[0] ??
    input.legs.find(
      (leg) =>
        leg.state === 'SKIPPED' &&
        leg.skipReason === 'unanswered' &&
        live.has(normaliseLogin(leg.reviewer)),
    );
  if (running !== undefined) {
    return { kind: 'WAITING-REVIEW-RUN-LIVE', reviewer: running.reviewer };
  }
  return { kind: 'settled' };
}
