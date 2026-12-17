/**
 * Proves the source: how `transactionLockAcquirer` decides that a refused
 * lock-directory creation means "another holder has it, wait and try again"
 * rather than a failure, on each platform; that a lock whose owner record
 * cannot be written is removed; and when a lock with no readable owner record
 * is stale. Every filesystem call and the clock are injected fakes; nothing
 * touches disk. Removals are the host's output and are read from its record.
 */
import { describe, expect, it } from 'vitest';

import {
  lockHeldRefusal,
  transactionLockAcquirer,
  type TransactionLockHost,
} from './transaction-lock.js';

const FILE_PATH = '/state/counter.json';
const LOCK_DIR = `${FILE_PATH}.transaction`;
const STALE_MS = 1000;

function refusal(code: string): Error {
  return Object.assign(new Error(`${code}: ${LOCK_DIR}`), { code });
}

const created = (): Promise<void> => Promise.resolve();

function refused(code: string): () => Promise<void> {
  const error = refusal(code);
  return () => Promise.reject(error);
}

/**
 * A host whose lock-directory creations answer, in order, with the scripted
 * outcomes, and create the directory once the script is spent. No owner
 * record is ever readable; the lock directory was last modified at time 0,
 * and the clock reads `now`. Every removal lands in `removed`.
 */
function scriptedHost(
  platform: NodeJS.Platform,
  creations: readonly (() => Promise<void>)[],
  overrides: Partial<TransactionLockHost> = {},
): { readonly host: TransactionLockHost; readonly removed: string[] } {
  const outcomes = [...creations];
  const removed: string[] = [];
  const host: TransactionLockHost = {
    makeDirectory: () => (outcomes.shift() ?? created)(),
    writeText: async () => undefined,
    readText: () => Promise.reject(refusal('ENOENT')),
    readModifiedTime: async () => 0,
    removeTree: async (path) => {
      removed.push(path);
    },
    wait: async () => undefined,
    now: () => 0,
    isHeldRefusal: lockHeldRefusal(platform),
    ...overrides,
  };
  return { host, removed };
}

describe('transactionLockAcquirer', () => {
  it('acquires the lock once the previous holder has released it', async () => {
    const { host } = scriptedHost('linux', [refused('EEXIST'), created]);

    await expect(
      transactionLockAcquirer(host)({ filePath: FILE_PATH, staleMs: STALE_MS, attempts: 2 }),
    ).resolves.toEqual(expect.any(Function));
  });

  it('on Windows, waits out the EPERM of a lock directory its last holder is still removing', async () => {
    const { host } = scriptedHost('win32', [refused('EPERM'), created]);

    await expect(
      transactionLockAcquirer(host)({ filePath: FILE_PATH, staleMs: STALE_MS, attempts: 2 }),
    ).resolves.toEqual(expect.any(Function));
  });

  it('outside Windows, fails at once with the EPERM itself', async () => {
    const eperm = refusal('EPERM');
    const { host } = scriptedHost('linux', [() => Promise.reject(eperm), created]);

    await expect(
      transactionLockAcquirer(host)({ filePath: FILE_PATH, staleMs: STALE_MS, attempts: 2 }),
    ).rejects.toBe(eperm);
  });

  it('when every attempt is refused, names the last refusal as the cause and in the message', async () => {
    const last = refusal('EPERM');
    const { host } = scriptedHost('win32', [refused('EPERM'), () => Promise.reject(last)]);

    await expect(
      transactionLockAcquirer(host)({ filePath: FILE_PATH, staleMs: STALE_MS, attempts: 2 }),
    ).rejects.toThrow(
      expect.objectContaining({
        message: `could not acquire state transaction for ${FILE_PATH}: ${last.message}`,
        cause: last,
      }),
    );
  });

  it('removes the lock directory and fails with the write error when the owner record cannot be written', async () => {
    const writeError = refusal('ENOSPC');
    const { host, removed } = scriptedHost('linux', [created], {
      writeText: () => Promise.reject(writeError),
    });

    await expect(
      transactionLockAcquirer(host)({ filePath: FILE_PATH, staleMs: STALE_MS, attempts: 1 }),
    ).rejects.toBe(writeError);
    expect(removed).toStrictEqual([LOCK_DIR]);
  });

  it('removes a lock with no readable owner record once its directory is older than staleMs', async () => {
    const { host, removed } = scriptedHost('linux', [refused('EEXIST'), created], {
      now: () => STALE_MS + 1,
    });

    await expect(
      transactionLockAcquirer(host)({ filePath: FILE_PATH, staleMs: STALE_MS, attempts: 2 }),
    ).resolves.toEqual(expect.any(Function));
    expect(removed).toStrictEqual([LOCK_DIR]);
  });

  it('reports the write error and the removal error together when neither the owner record nor the lock directory can be handled', async () => {
    const writeError = refusal('ENOSPC');
    const removeError = refusal('EBUSY');
    const { host } = scriptedHost('linux', [created], {
      writeText: () => Promise.reject(writeError),
      removeTree: () => Promise.reject(removeError),
    });

    await expect(
      transactionLockAcquirer(host)({ filePath: FILE_PATH, staleMs: STALE_MS, attempts: 1 }),
    ).rejects.toThrow(
      expect.objectContaining({
        constructor: AggregateError,
        errors: [writeError, removeError],
        message: `could not write the owner record of ${LOCK_DIR}, nor remove it: ${writeError.message}; ${removeError.message}`,
      }),
    );
  });

  it('ages a lock by its owner record before its directory: an old record is stale', async () => {
    const { host, removed } = scriptedHost('linux', [refused('EEXIST'), created], {
      readText: async () => JSON.stringify({ created_at: new Date(0).toISOString() }),
      readModifiedTime: async () => STALE_MS + 1,
      now: () => STALE_MS + 1,
    });

    await expect(
      transactionLockAcquirer(host)({ filePath: FILE_PATH, staleMs: STALE_MS, attempts: 2 }),
    ).resolves.toEqual(expect.any(Function));
    expect(removed).toStrictEqual([LOCK_DIR]);
  });

  it('ages a lock by its owner record before its directory: a young record is kept', async () => {
    const { host, removed } = scriptedHost('linux', [refused('EEXIST')], {
      readText: async () => JSON.stringify({ created_at: new Date(STALE_MS).toISOString() }),
      readModifiedTime: async () => 0,
      now: () => STALE_MS + 1,
    });

    await expect(
      transactionLockAcquirer(host)({ filePath: FILE_PATH, staleMs: STALE_MS, attempts: 1 }),
    ).rejects.toThrow(`could not acquire state transaction for ${FILE_PATH}`);
    expect(removed).toStrictEqual([]);
  });

  it('carries on to the next attempt when the age of a lock with no owner record cannot be read', async () => {
    const { host } = scriptedHost('linux', [refused('EEXIST'), created], {
      readModifiedTime: () => Promise.reject(refusal('EACCES')),
    });

    await expect(
      transactionLockAcquirer(host)({ filePath: FILE_PATH, staleMs: STALE_MS, attempts: 2 }),
    ).resolves.toEqual(expect.any(Function));
  });

  it('keeps a lock with no readable owner record while its directory is younger than staleMs', async () => {
    const { host, removed } = scriptedHost('linux', [refused('EEXIST')], {
      now: () => STALE_MS,
    });

    await expect(
      transactionLockAcquirer(host)({ filePath: FILE_PATH, staleMs: STALE_MS, attempts: 1 }),
    ).rejects.toThrow(`could not acquire state transaction for ${FILE_PATH}`);
    expect(removed).toStrictEqual([]);
  });
});
