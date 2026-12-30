import { printable } from '../pr-watch/printable.js';
import type { PlannedDelete } from './retire-decision.js';
import type { DefaultBranchReading, RemoteRefReading } from './retire-parse.js';

/**
 * What `merge-bot retire` makes of a ref or a default branch read again,
 * before or after a delete, against what the decision planned. Pure.
 */

/** The remote ref re-read just before its delete, against the sha it was proven at. */
export function classifyRemoteReread(
  target: PlannedDelete,
  reread: RemoteRefReading,
): 'same' | 'absent' | 'moved' {
  if (reread.kind === 'absent') {
    return 'absent';
  }
  return reread.sha === target.expectedSha ? 'same' : 'moved';
}

/** What the remote delete left, read back after GitHub answered. */
export type RemoteDeleteOutcome =
  | { readonly kind: 'deleted' }
  | { readonly kind: 'absent' }
  | { readonly kind: 'unchanged' }
  | { readonly kind: 'moved'; readonly sha: string }
  | { readonly kind: 'replaced'; readonly sha: string };

/**
 * Classify the remote delete by the ref read back, never by GitHub's answer
 * alone: a stale `beforeOid` answers a generic error, and a 5xx can follow a
 * delete that happened. The ref gone after an accepted delete is this
 * command's delete; gone after a refused one is reported absent, since
 * either another writer removed it or the delete happened behind an error.
 * A ref at another sha after an ACCEPTED delete was deleted and then
 * re-created (replaced); after a refused one, it moved after its proof, or
 * was re-created after a delete that happened behind the error, and which
 * is not known (moved).
 */
export function classifyRemoteReadback(
  target: PlannedDelete,
  accepted: boolean,
  readback: RemoteRefReading,
): RemoteDeleteOutcome {
  if (readback.kind === 'absent') {
    return { kind: accepted ? 'deleted' : 'absent' };
  }
  if (readback.sha === target.expectedSha) {
    return { kind: 'unchanged' };
  }
  return { kind: accepted ? 'replaced' : 'moved', sha: readback.sha };
}

/**
 * Whether the identity's repository, read through GitHub at the mint, has
 * the default branch the proofs were made on, by name and by tip. `origin`'s
 * traffic can be rewritten (`insteadOf`), so the repository git read may not
 * be the one the bot deletes in; equal shas make the proofs hold in both,
 * because ancestry is a fact about commits, not about repositories. That
 * holds because the proofs read the commits as they are: replacement refs
 * and grafts, which can give a commit other parents, are off for every read.
 */
export function baseMismatch(
  proven: DefaultBranchReading,
  read: DefaultBranchReading | undefined,
): string | undefined {
  if (read?.name === proven.name && read.sha === proven.sha) {
    return undefined;
  }
  const seen = read === undefined ? 'no default branch' : `${printable(read.name)}@${read.sha}`;
  return `the bot's repository reads ${seen} as its default, not ${proven.name}@${proven.sha} as proven: origin's traffic reaches another repository, or the default moved; re-run`;
}

/** What a local compare-and-swap delete left behind. */
export type CasOutcome =
  | { readonly kind: 'deleted' }
  | { readonly kind: 'absent' }
  | { readonly kind: 'kept'; readonly sha: string }
  | { readonly kind: 'unchanged'; readonly detail: string };

/** A local compare-and-swap delete as run: its exit, the ref re-read after a failure, git's words. */
export interface CasReading {
  readonly exitedClean: boolean;
  /** The ref's sha re-read after a non-zero exit; undefined when it is gone. */
  readonly rereadSha: string | undefined;
  readonly detail: string;
}

/**
 * Classify `update-ref -d <ref> <expected>` by the ref it left, never by its
 * text: git exits 1 when the ref was already gone, when it had moved, and
 * when it could not be locked. Only a ref at ANOTHER sha moved; one still at
 * the proven sha is a delete that failed, reported with git's words.
 */
export function classifyCasOutcome(target: PlannedDelete, reading: CasReading): CasOutcome {
  if (reading.exitedClean) {
    return { kind: 'deleted' };
  }
  if (reading.rereadSha === undefined) {
    return { kind: 'absent' };
  }
  return reading.rereadSha === target.expectedSha
    ? { kind: 'unchanged', detail: reading.detail }
    : { kind: 'kept', sha: reading.rereadSha };
}
