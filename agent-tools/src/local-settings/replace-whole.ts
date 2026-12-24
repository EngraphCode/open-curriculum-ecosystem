/**
 * Replace a file whole, or leave it as it was.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { type OwnerOnlyWriteOps } from '../mcp-conformance/owner-only-write-ops.js';

/** The file system calls that a replacement makes. */
export type ReplaceOps = Pick<
  OwnerOnlyWriteOps,
  'open' | 'write' | 'fchmod' | 'close' | 'rename' | 'unlink'
> & {
  /** Flush the file to the disk. */
  readonly fsync: (fd: number) => void;
};

/** The file to replace: its new text, and the access rights it has and keeps. */
export interface Replacement {
  readonly path: string;
  readonly text: string;
  readonly mode: number;
}

/**
 * Write the new text to a file beside the old one, readable by its owner alone until it is whole, and
 * rename it into place once it is on the disk, so that a loss of power leaves one of the two whole.
 * If any step fails, the file beside it is removed and the old one stands.
 */
export function replaceWhole(
  { path, text, mode }: Replacement,
  beside: string,
  ops: ReplaceOps,
): Result<void, Error> {
  let created = false;
  try {
    const file = ops.open(beside, 'wx', 0o600);
    created = true;
    try {
      ops.write(file, text);
      ops.fchmod(file, mode);
      ops.fsync(file);
    } finally {
      ops.close(file);
    }
    ops.rename(beside, path);
    return ok(undefined);
  } catch {
    return created ? discard(beside, ops) : err(new Error('no file can be written beside it'));
  }
}

function discard(beside: string, ops: ReplaceOps): Result<never, Error> {
  try {
    ops.unlink(beside);
    return err(new Error('the new file could not be written'));
  } catch {
    return err(new Error(`the new file could not be written, and ${beside} must be deleted`));
  }
}
