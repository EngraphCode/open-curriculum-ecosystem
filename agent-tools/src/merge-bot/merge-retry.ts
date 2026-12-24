import type { Result } from '@oaknational/result';

import { MergeabilityPendingError, ReadingUnavailableError } from './merge-reading.js';
import type { MergeOutcome } from './merge-outcome.js';

/**
 * Whether a look's outcome is worth another look, and the progress label if so.
 *
 * Three outcomes are: a refusal the decision marked as awaiting settlement (the verdict's own
 * wait state, which resolves by time; a terminal refusal never polls); GitHub still working out
 * the mergeability; and any other failed reading, once a reading has been completed. Until one
 * has, such a failure is a broken environment and stops the run at once, however many looks
 * went by waiting for the mergeability. Everything else is terminal.
 *
 * @param outcome - What this look came to.
 * @param hasRead - Whether any look of this run, this one included, has completed a reading.
 */
export function retryLabel(
  outcome: Result<MergeOutcome, Error>,
  hasRead: boolean,
): string | undefined {
  if (outcome.ok) {
    return outcome.value.kind === 'refused' && outcome.value.awaitsSettlement
      ? (outcome.value.verdictState ?? undefined)
      : undefined;
  }
  // A label of its own: the reading's message tells its reader to run again.
  if (outcome.error instanceof MergeabilityPendingError) {
    return 'GitHub is still working out whether the branch can merge';
  }
  return hasRead && outcome.error instanceof ReadingUnavailableError
    ? `reading unavailable (${outcome.error.message})`
    : undefined;
}
