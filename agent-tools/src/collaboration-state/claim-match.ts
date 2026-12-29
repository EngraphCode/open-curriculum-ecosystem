/**
 * Whether a claim command names a claim that there is. It stands by itself, so
 * that a command which needs only this loads nothing else.
 *
 * @packageDocumentation
 */

import { fail } from './cli-fail.js';
import { type CollaborationClaim } from './types.js';

/**
 * Fail loudly when a write targets a claim id that matches nothing. A silent
 * no-op on an unmatched id (e.g. a short prefix passed instead of the full
 * UUID) leaves the registry diverged from the caller's belief; the loud
 * failure is the cure.
 *
 * Runs inside the transactional transform, so no write happens on a miss.
 * On the optimistic-retry path (`claims heartbeat`) the check re-runs per
 * attempt: a claim closed concurrently between attempts surfaces as this
 * no-match failure, which is the honest report of the registry's state at
 * write time.
 */
export function assertClaimMatches(claims: readonly CollaborationClaim[], claimId: string): void {
  if (!claims.some((claim) => claim.claim_id === claimId)) {
    fail(`no active claim matches ${claimId}`);
  }
}
