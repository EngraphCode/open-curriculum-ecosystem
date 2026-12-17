import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';

import { aggregateWithMessages, messageOf } from './error-messages.js';
import { isErrnoCode } from './errno.js';

/**
 * Everything a file transaction lock needs from its host: the filesystem
 * calls, the clock, and the platform's reading of a refused lock-directory
 * creation. Injected so every branch is provable from any host without IO.
 */
export interface TransactionLockHost {
  /** Creates one directory; refuses when the path is taken. */
  readonly makeDirectory: (path: string) => Promise<void>;
  readonly writeText: (path: string, text: string) => Promise<void>;
  readonly readText: (path: string) => Promise<string>;
  /** When the path was last modified, in milliseconds since the epoch. */
  readonly readModifiedTime: (path: string) => Promise<number>;
  /** Removes a directory and its contents; a missing path is not an error. */
  readonly removeTree: (path: string) => Promise<void>;
  readonly wait: (milliseconds: number) => Promise<void>;
  /** Milliseconds since the epoch. */
  readonly now: () => number;
  /** Whether a refusal of `makeDirectory` means another holder has the lock. */
  readonly isHeldRefusal: (error: unknown) => boolean;
}

/** Acquires the transaction lock of one file and returns its release. */
export type FileTransactionLockAcquirer = (input: {
  readonly filePath: string;
  readonly staleMs: number;
  readonly attempts: number;
}) => Promise<() => Promise<void>>;

/**
 * The platform's reading of a refused lock-directory creation: which refusals
 * mean "another holder has the lock, wait and try again".
 *
 * @remarks
 * Everywhere, `EEXIST` means the lock directory exists, so it is held. On
 * Windows a directory whose removal has begun but not finished (its last
 * holder releasing it while another handle in it is still open) cannot be
 * created again until the removal completes, and `mkdir` answers `EPERM`
 * there, not `EEXIST`. The lock is still occupied, by a holder on its way
 * out, so on Windows `EPERM` is waited out like `EEXIST`. Outside Windows an
 * `EPERM` from `mkdir` is a real refusal and fails at once. A Windows `EPERM`
 * that never clears is not lost: when the attempts run out, the acquisition
 * error names the last refusal as its cause and carries its message.
 *
 * `platform` is injected so both readings are provable from any host.
 */
export function lockHeldRefusal(platform: NodeJS.Platform): (error: unknown) => boolean {
  return platform === 'win32'
    ? (error) => isErrnoCode(error, 'EEXIST') || isErrnoCode(error, 'EPERM')
    : (error) => isErrnoCode(error, 'EEXIST');
}

/** Node-backed {@link TransactionLockHost} for the running platform. */
function nodeTransactionLockHost(): TransactionLockHost {
  return {
    makeDirectory: async (path) => {
      await mkdir(path);
    },
    writeText: (path, text) => writeFile(path, text),
    readText: (path) => readFile(path, 'utf8'),
    readModifiedTime: async (path) => (await stat(path)).mtimeMs,
    removeTree: (path) => rm(path, { recursive: true, force: true }),
    wait: delay,
    now: () => Date.now(),
    isHeldRefusal: lockHeldRefusal(process.platform),
  };
}

/**
 * Builds a lock acquirer over the given host. The lock is a directory beside
 * the file, created exclusively, holding an owner record; a held lock is
 * retried after a short wait, and one older than `staleMs` is removed. A
 * lock's age is its owner record's `created_at`; a lock with no readable
 * owner record (its holder failed between creating the directory and writing
 * the record, or is still writing it) is aged by its directory's last
 * modification, so it is removed only once it has stood unclaimed for
 * `staleMs`.
 */
export function transactionLockAcquirer(host: TransactionLockHost): FileTransactionLockAcquirer {
  return async (input) => {
    const lockDir = `${input.filePath}.transaction`;
    let lastRefusal: unknown;
    for (let attempt = 1; attempt <= input.attempts; attempt += 1) {
      const refusal = await tryCreateLock(host, lockDir);
      if (refusal === undefined) {
        return () => host.removeTree(lockDir);
      }
      lastRefusal = refusal;
      await removeStaleLock(host, lockDir, input.staleMs);
      await host.wait(Math.min(attempt * 10, 100));
    }

    throw new Error(
      `could not acquire state transaction for ${input.filePath}: ${messageOf(lastRefusal)}`,
      { cause: lastRefusal },
    );
  };
}

/** Acquires a file's transaction lock on this host's filesystem and clock. */
export const acquireFileTransactionLock: FileTransactionLockAcquirer =
  transactionLockAcquirer(nodeTransactionLockHost());

/**
 * Creates the lock directory and its owner record. Returns `undefined` when
 * the lock was taken, or the refusal when another holder has it; any other
 * failure is thrown. When the owner record cannot be written, the directory
 * is removed before the write error is thrown, so no lock is left that no
 * one owns.
 */
async function tryCreateLock(host: TransactionLockHost, lockDir: string): Promise<unknown> {
  try {
    await host.makeDirectory(lockDir);
  } catch (error) {
    if (host.isHeldRefusal(error)) {
      return error;
    }
    throw error;
  }
  try {
    await host.writeText(
      `${lockDir}/owner.json`,
      `${JSON.stringify(lockMetadata(host), null, 2)}\n`,
    );
  } catch (writeError) {
    await host.removeTree(lockDir).catch((removeError: unknown) => {
      throw aggregateWithMessages(
        [writeError, removeError],
        `could not write the owner record of ${lockDir}, nor remove it`,
      );
    });
    throw writeError;
  }
  return undefined;
}

async function removeStaleLock(
  host: TransactionLockHost,
  lockDir: string,
  staleMs: number,
): Promise<void> {
  const createdAt = await readLockCreatedAt(host, lockDir);
  if (createdAt !== undefined && host.now() - createdAt > staleMs) {
    await host.removeTree(lockDir);
  }
}

/**
 * When the lock was taken: its owner record's `created_at`, or, with no
 * readable record, its directory's last modification. `undefined` when
 * neither can be read: the directory may be gone or being removed, or its
 * age unreadable for another reason; the lock is then not judged, and the
 * acquirer carries on to its next attempt, whose refusal, if the last, is
 * the cause of the acquisition error.
 */
async function readLockCreatedAt(
  host: TransactionLockHost,
  lockDir: string,
): Promise<number | undefined> {
  const metadata = await readLockMetadata(host, lockDir);
  if (metadata !== undefined) {
    return Date.parse(metadata.created_at);
  }
  return host.readModifiedTime(lockDir).catch(() => undefined);
}

async function readLockMetadata(
  host: TransactionLockHost,
  lockDir: string,
): Promise<{ readonly created_at: string } | undefined> {
  try {
    const parsed: unknown = JSON.parse(await host.readText(`${lockDir}/owner.json`));
    return isLockMetadata(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

function lockMetadata(host: TransactionLockHost): {
  readonly owner_id: string;
  readonly created_at: string;
} {
  return {
    owner_id: randomUUID(),
    created_at: new Date(host.now()).toISOString(),
  };
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

function isLockMetadata(value: unknown): value is { readonly created_at: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'created_at' in value &&
    typeof value.created_at === 'string'
  );
}
