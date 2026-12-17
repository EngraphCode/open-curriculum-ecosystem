/**
 * The JSON state transaction: an operation run while holding the file
 * transaction locks of every file it touches, each released whatever the
 * outcome, with a failed release reported and never swallowed.
 */
import {
  acquireFileTransactionLock,
  type FileTransactionLockAcquirer,
} from './transaction-lock.js';
import { aggregateWithMessages } from './error-messages.js';

const DEFAULT_LOCK_STALE_MS = 30000;
const DEFAULT_LOCK_ATTEMPTS = 100;

/**
 * The operation of a JSON state transaction succeeded, but releasing a file
 * transaction lock failed. The operation's result is kept as `value`, since
 * its writes have landed, and the release failure is the `cause`.
 */
export class TransactionReleaseError<T> extends Error {
  readonly value: T;

  constructor(value: T, releaseError: unknown) {
    super('the state transaction succeeded but a transaction lock could not be released', {
      cause: releaseError,
    });
    this.name = 'TransactionReleaseError';
    this.value = value;
  }
}

/**
 * Builds a JSON state transaction runner over the given lock acquirer. Every
 * acquired lock is released whatever the outcome. A failed release is never
 * swallowed: after a successful operation it throws a
 * {@link TransactionReleaseError} carrying the result; after a failed one it
 * throws an `AggregateError` of the operation error and the release error.
 */
export function jsonStateTransactionRunner(acquire: FileTransactionLockAcquirer) {
  return async function runTransaction<T>(input: {
    readonly filePaths: readonly string[];
    readonly operation: () => Promise<T>;
    readonly lockStaleMs?: number;
    readonly lockAttempts?: number;
  }): Promise<T> {
    const releases: (() => Promise<void>)[] = [];
    let outcome:
      { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: unknown };
    try {
      for (const filePath of uniqueSortedPaths(input.filePaths)) {
        releases.push(
          await acquire({
            filePath,
            staleMs: input.lockStaleMs ?? DEFAULT_LOCK_STALE_MS,
            attempts: input.lockAttempts ?? DEFAULT_LOCK_ATTEMPTS,
          }),
        );
      }
      outcome = { ok: true, value: await input.operation() };
    } catch (error) {
      outcome = { ok: false, error };
    }
    const releaseError = await releaseLocks(releases);
    if (outcome.ok) {
      if (releaseError === undefined) {
        return outcome.value;
      }
      throw new TransactionReleaseError(outcome.value, releaseError);
    }
    if (releaseError === undefined) {
      throw outcome.error;
    }
    throw aggregateWithMessages(
      [outcome.error, releaseError],
      'the state transaction failed and a transaction lock could not be released',
    );
  };
}

/**
 * Run a JSON state transaction behind short-lived file transaction directories.
 */
export const runJsonStateTransaction = jsonStateTransactionRunner(acquireFileTransactionLock);

/**
 * Releases every lock, latest first, whether or not an earlier release
 * failed. Returns `undefined` when all were released, the one failure, or an
 * `AggregateError` of several.
 */
async function releaseLocks(releases: readonly (() => Promise<void>)[]): Promise<unknown> {
  const failures: unknown[] = [];
  for (const release of releases.toReversed()) {
    await release().catch((error: unknown) => {
      failures.push(error);
    });
  }
  return failures.length > 1
    ? aggregateWithMessages(failures, 'transaction locks could not be released')
    : failures[0];
}

function uniqueSortedPaths(filePaths: readonly string[]): readonly string[] {
  return Array.from(new Set(filePaths)).toSorted((a, b) => a.localeCompare(b));
}
