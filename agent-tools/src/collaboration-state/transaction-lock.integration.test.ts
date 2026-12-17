/**
 * Proves the source: how `transactionLockAcquirer` decides that a refused
 * lock-directory creation means "another holder has it, wait and try again"
 * rather than a failure, on each platform. Every filesystem call and the
 * clock are injected fakes; nothing touches disk.
 */
import { describe, expect, it } from 'vitest';

import {
  lockHeldRefusal,
  transactionLockAcquirer,
  type TransactionLockHost,
} from './transaction-lock.js';

const FILE_PATH = '/state/counter.json';

function refusal(code: string): Error {
  return Object.assign(new Error(`${code}: mkdir '${FILE_PATH}.transaction'`), { code });
}

const created = (): Promise<void> => Promise.resolve();

function refused(code: string): () => Promise<void> {
  const error = refusal(code);
  return () => Promise.reject(error);
}

/**
 * A host whose lock-directory creations answer, in order, with the scripted
 * outcomes, and create the directory once the script is spent. No lock
 * metadata is ever readable, so no lock is judged stale.
 */
function scriptedHost(
  platform: NodeJS.Platform,
  creations: readonly (() => Promise<void>)[],
): TransactionLockHost {
  const outcomes = [...creations];
  return {
    makeDirectory: () => (outcomes.shift() ?? created)(),
    writeText: async () => undefined,
    readText: () => Promise.reject(refusal('ENOENT')),
    removeTree: async () => undefined,
    wait: async () => undefined,
    now: () => 0,
    isHeldRefusal: lockHeldRefusal(platform),
  };
}

describe('transactionLockAcquirer', () => {
  it('acquires the lock once the previous holder has released it', async () => {
    const acquire = transactionLockAcquirer(scriptedHost('linux', [refused('EEXIST'), created]));

    await expect(acquire({ filePath: FILE_PATH, staleMs: 1000, attempts: 2 })).resolves.toEqual(
      expect.any(Function),
    );
  });

  it('on Windows, waits out the EPERM of a lock directory its last holder is still removing', async () => {
    const acquire = transactionLockAcquirer(scriptedHost('win32', [refused('EPERM'), created]));

    await expect(acquire({ filePath: FILE_PATH, staleMs: 1000, attempts: 2 })).resolves.toEqual(
      expect.any(Function),
    );
  });

  it('outside Windows, fails at once with the EPERM itself', async () => {
    const eperm = refusal('EPERM');
    const acquire = transactionLockAcquirer(
      scriptedHost('linux', [() => Promise.reject(eperm), created]),
    );

    await expect(acquire({ filePath: FILE_PATH, staleMs: 1000, attempts: 2 })).rejects.toBe(eperm);
  });

  it('when every attempt is refused, names the last refusal as the cause', async () => {
    const last = refusal('EPERM');
    const acquire = transactionLockAcquirer(
      scriptedHost('win32', [refused('EPERM'), () => Promise.reject(last)]),
    );

    await expect(acquire({ filePath: FILE_PATH, staleMs: 1000, attempts: 2 })).rejects.toThrow(
      expect.objectContaining({
        message: `could not acquire state transaction for ${FILE_PATH}`,
        cause: last,
      }),
    );
  });
});
