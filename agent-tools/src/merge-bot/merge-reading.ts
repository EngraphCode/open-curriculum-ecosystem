import { err, ok, type Result } from '@oaknational/result';

import type { GhCommandExecutor } from '../pr-watch/gh.js';
import {
  MergeabilityNotComputedError,
  readPrStateReading,
  type ReadPrStateOptions,
} from '../pr-watch/state-gh.js';
import type { PrStateReading } from '../pr-watch/state-types.js';

/**
 * The reading `merge-bot merge` takes of the pull request, and the kinds of
 * failure its poll loop chooses between.
 */

/**
 * A failed PR-state reading, typed so the poll loop can classify it as retryable-within-budget
 * (security H4): pr-watch's reader throws by design on transients (a moved head, a gh non-zero
 * exit), and that throw must never escape into the usage-error exit path.
 */
export class ReadingUnavailableError extends Error {}

/**
 * GitHub has not worked out yet whether the branch can merge. The reading worked and the answer
 * is on its way, so the poll loop waits for it from its first look, where any other failed
 * reading means a broken environment.
 */
export class MergeabilityPendingError extends ReadingUnavailableError {}

/**
 * pr-watch's reading with its throw translated at this one boundary (ADR-088): the poll loop
 * needs the failure as a typed value, and its kind survives the translation.
 */
export function translatedReading(
  gh: GhCommandExecutor,
): (options: ReadPrStateOptions) => Result<PrStateReading, ReadingUnavailableError> {
  return (options) => {
    try {
      return ok(readPrStateReading({ ...options, execFileSync: gh }));
    } catch (error) {
      const message = `PR state reading failed: ${error instanceof Error ? error.message : String(error)}`;
      return err(
        error instanceof MergeabilityNotComputedError
          ? new MergeabilityPendingError(message)
          : new ReadingUnavailableError(message),
      );
    }
  };
}
