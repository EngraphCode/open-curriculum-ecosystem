import type { PrVerdict } from '../pr-watch/state-types.js';
import type { ResolvedVerdict } from './merge-door-checks.js';

/**
 * The execution outcome: merged, or a typed refusal reported by name. BOTH arms
 * carry the verdict's evidence (security H3): an irreversible act records its grounds.
 */
export type MergeOutcome =
  | { readonly kind: 'merged'; readonly sha: string; readonly evidence: readonly string[] }
  | {
      readonly kind: 'refused';
      readonly reason: string;
      /**
       * The verdict as a FIELD, so the poll loop reads it by name, never by parsing prose;
       * null for a refusal made before the verdict was read.
       */
      readonly verdictState: PrVerdict['state'] | null;
      /** Whether the poll loop may outwait this refusal (`merge-decision.ts`); a terminal one ends it. */
      readonly awaitsSettlement: boolean;
      readonly evidence: readonly string[];
      readonly outstandingChecks: ResolvedVerdict['outstandingChecks'];
    };

/** A refusal made before the pull request's state is read: no verdict, evidence or checks. */
export function refusalBeforeReading(reason: string): Extract<MergeOutcome, { kind: 'refused' }> {
  return {
    kind: 'refused',
    reason,
    verdictState: null,
    awaitsSettlement: false,
    evidence: [],
    outstandingChecks: { pending: [], notReported: [] },
  };
}
