/**
 * Copy the primary checkout's `.env.local` files into a worktree, over the
 * file operations it is given.
 *
 * @remarks
 * The files hold secrets, so nothing here returns or throws any of a file's
 * text, or an error that could carry it: each file's outcome is one of a few
 * fixed words, and a file kept is said to be the same or not and no more.
 * A copy is created exclusively, so it never replaces an entry and never
 * follows a link, and with a mode that lets only its owner read it from the
 * moment it exists. Windows does not enforce that mode: there the copy is only
 * as private as its folder.
 *
 * @packageDocumentation
 */

import { join } from 'node:path';

/** The files the command copies, relative to a checkout's root: this list and no other. */
export const ENV_FILES: readonly string[] = [
  '.env.local',
  'apps/oak-search-cli/.env.local',
  'apps/oak-curriculum-mcp-streamable-http/.env.local',
  'demos/oak-curriculum-hub/.env.local',
];

const OWNER_ONLY = 0o600;

/**
 * What was kept, against the primary checkout's file. `not compared`: it is
 * no plain file (a link, say), or one of the two could not be read.
 */
type Kept = 'kept (same)' | 'kept (differs)' | 'kept (not compared)';

/**
 * What became of one file: `copied`; kept, the worktree already has an entry
 * there; `absent`, the primary checkout has none; failed, with the reason
 * where the worktree lacks the file's folder.
 */
type Outcome = 'copied' | Kept | 'absent' | Failed;

type Failed = 'failed' | 'failed (no such folder)';

/** One listed file and what became of it. */
export interface EnvFileOutcome {
  readonly path: string;
  readonly outcome: Outcome;
}

/**
 * Whether an outcome is a failure.
 *
 * @param outcome - What became of a file.
 * @returns `true` for a file that was to be copied and was not.
 */
export function isFailure(outcome: Outcome): outcome is Failed {
  return outcome === 'failed' || outcome === 'failed (no such folder)';
}

/** The file operations the copy is made of. Any of them may throw. */
export interface EnvFiles {
  /** What lies at a path, never following a link: a link, dangling or not, is `other`. */
  readonly entryAt: (path: string) => 'file' | 'other' | 'absent';
  /** A file's bytes; `undefined` when there is no file. */
  readonly read: (path: string) => Uint8Array | undefined;
  /** Create a file with a mode and open it, or say why not: something lies there, or it has no folder. */
  readonly openNew: (path: string, mode: number) => number | 'taken' | 'no folder';
  readonly write: (descriptor: number, content: Uint8Array) => void;
  readonly close: (descriptor: number) => void;
  readonly remove: (path: string) => void;
}

/**
 * Copy every listed file the primary checkout has and the worktree lacks.
 *
 * @param primary - Absolute path of the primary checkout.
 * @param worktree - Absolute path of the worktree.
 * @param files - The file operations.
 * @returns One outcome a listed file, in the list's order. It never throws,
 *   and one file's failure does not stop the next.
 */
export function copyEnvFiles(
  primary: string,
  worktree: string,
  files: EnvFiles,
): readonly EnvFileOutcome[] {
  return ENV_FILES.map((path) => ({
    path,
    outcome: copyOne(join(primary, path), join(worktree, path), files),
  }));
}

function copyOne(source: string, target: string, files: EnvFiles): Outcome {
  try {
    if (files.entryAt(target) !== 'absent') {
      return keep(source, target, files);
    }
    const content = files.read(source);
    if (content === undefined) {
      return 'absent';
    }
    const opened = files.openNew(target, OWNER_ONLY);
    if (opened === 'no folder') {
      return 'failed (no such folder)';
    }
    return opened === 'taken' ? keep(source, target, files) : fill(opened, target, content, files);
  } catch {
    return 'failed';
  }
}

/** Compare the entry left in place with the primary checkout's file. */
function keep(source: string, target: string, files: EnvFiles): Kept {
  try {
    const theirs = files.entryAt(target) === 'file' ? files.read(target) : undefined;
    const ours = files.read(source);
    if (theirs === undefined || ours === undefined) {
      return 'kept (not compared)';
    }
    return Buffer.from(theirs).equals(ours) ? 'kept (same)' : 'kept (differs)';
  } catch {
    return 'kept (not compared)';
  }
}

/** Fill the file just created, or take it away: part of a file would be kept by the next run. */
function fill(descriptor: number, target: string, content: Uint8Array, files: EnvFiles): Outcome {
  try {
    try {
      files.write(descriptor, content);
    } finally {
      files.close(descriptor);
    }
    return 'copied';
  } catch {
    files.remove(target);
    return 'failed';
  }
}
