/**
 * Proves the source: what `jsonStateTransactionRunner` reports when releasing
 * a file transaction lock fails, after the operation succeeded or failed, and
 * that every lock is released even when one release fails. The lock acquirer
 * is an injected fake; nothing touches disk. Releases are the runner's output
 * and are read from the fake's record.
 */
import { describe, expect, it } from 'vitest';

import { TransactionReleaseError, jsonStateTransactionRunner } from './transaction-runner.js';

const releaseError = new Error('EBUSY: rmdir /state/a.json.transaction');

/**
 * An acquirer whose release of each file's lock is the given outcome, and
 * which records the path of every lock it released.
 */
function recordingAcquirer(releases: Readonly<Record<string, () => Promise<void>>>): {
  readonly acquire: Parameters<typeof jsonStateTransactionRunner>[0];
  readonly released: string[];
} {
  const released: string[] = [];
  return {
    acquire:
      async ({ filePath }) =>
      async () => {
        await releases[filePath]?.();
        released.push(filePath);
      },
    released,
  };
}

describe('jsonStateTransactionRunner', () => {
  it('keeps the operation result on the error when the release fails after success', async () => {
    const { acquire } = recordingAcquirer({ '/state/a.json': () => Promise.reject(releaseError) });

    await expect(
      jsonStateTransactionRunner(acquire)({
        filePaths: ['/state/a.json'],
        operation: async () => 7,
      }),
    ).rejects.toThrow(
      expect.objectContaining({
        constructor: TransactionReleaseError,
        value: 7,
        cause: releaseError,
      }),
    );
  });

  it('reports both the operation error and the release error when both fail', async () => {
    const operationError = new Error('state says no');
    const { acquire } = recordingAcquirer({ '/state/a.json': () => Promise.reject(releaseError) });

    await expect(
      jsonStateTransactionRunner(acquire)({
        filePaths: ['/state/a.json'],
        operation: () => Promise.reject(operationError),
      }),
    ).rejects.toThrow(
      expect.objectContaining({
        constructor: AggregateError,
        errors: [operationError, releaseError],
        message: `the state transaction failed and a transaction lock could not be released: ${operationError.message}; ${releaseError.message}`,
      }),
    );
  });

  it('releases every other lock when one release fails', async () => {
    const { acquire, released } = recordingAcquirer({
      '/state/a.json': () => Promise.resolve(),
      '/state/b.json': () => Promise.reject(releaseError),
    });

    await expect(
      jsonStateTransactionRunner(acquire)({
        filePaths: ['/state/a.json', '/state/b.json'],
        operation: async () => 7,
      }),
    ).rejects.toThrow(TransactionReleaseError);
    expect(released).toStrictEqual(['/state/a.json']);
  });
});
