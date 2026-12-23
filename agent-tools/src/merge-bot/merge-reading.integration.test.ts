import assert from 'node:assert/strict';

import { describe, expect, it } from 'vitest';

import type { GhCommandExecutor } from '../pr-watch/gh.js';
import { HEAD, viewPayload } from '../pr-watch/test-helpers/state-gh-payloads.js';
import {
  MergeabilityPendingError,
  ReadingUnavailableError,
  translatedReading,
} from './merge-reading.js';

/**
 * The reading a real merge takes, over an injected `gh`: what kind of failure
 * reaches the poll loop. The loop's own choice between the kinds is proved in
 * `merge-first-poll.integration.test.ts`.
 */

const OPTIONS = { target: { number: 461 }, localReviewAccount: null };

function failureOver(gh: GhCommandExecutor): Error {
  const reading = translatedReading(gh)(OPTIONS);
  assert(!reading.ok, 'the reading fails');
  return reading.error;
}

describe('translatedReading', () => {
  it('says that GitHub has not worked out the mergeability yet as a kind of its own', () => {
    const failure = failureOver(() => viewPayload(HEAD, { mergeable: 'UNKNOWN' }));

    expect(failure).toBeInstanceOf(MergeabilityPendingError);
    // Still a failed reading, so a later poll outwaits it as it does any other.
    expect(failure).toBeInstanceOf(ReadingUnavailableError);
  });

  it('says any other failure as a reading that is unavailable, with its cause named', () => {
    const failure = failureOver(() => {
      throw new Error('gh not found');
    });

    expect(failure).toBeInstanceOf(ReadingUnavailableError);
    expect(failure).not.toBeInstanceOf(MergeabilityPendingError);
    expect(failure.message).toContain('gh not found');
  });
});
