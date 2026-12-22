/**
 * Copy the primary checkout's `.env.local` files into a worktree, over the
 * file operations it is given.
 *
 * @remarks
 * The files hold secrets, so nothing here returns or throws any of a file's
 * text, or an error that could carry it: each file's outcome is one word.
 * A copy is created exclusively and private to its owner from the moment it
 * exists, so it never replaces an entry, never follows a link and is at no
 * moment readable by anyone else.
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
 * What became of one file: `copied`; `kept`, the worktree already has an
 * entry there; `absent`, the primary checkout has none; `failed`.
 */
type Outcome = 'copied' | 'kept' | 'absent' | 'failed';

/** One listed file and what became of it. */
export interface EnvFileOutcome {
  readonly path: string;
  readonly outcome: Outcome;
}

/** The file operations the copy is made of. Any of them may throw. */
export interface EnvFiles {
  /** Whether anything lies at a path, a link included, dangling or not. */
  readonly entryExists: (path: string) => boolean;
  /** A file's bytes; `undefined` when there is no file. */
  readonly read: (path: string) => Uint8Array | undefined;
  /** Create a file that must not exist, with a mode; `undefined` when something lies there. */
  readonly openNew: (path: string, mode: number) => number | undefined;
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
    if (files.entryExists(target)) {
      return 'kept';
    }
    const content = files.read(source);
    if (content === undefined) {
      return 'absent';
    }
    const descriptor = files.openNew(target, OWNER_ONLY);
    return descriptor === undefined ? 'kept' : fill(descriptor, target, content, files);
  } catch {
    return 'failed';
  }
}

/** Fill the file just created, or take it away: part of a file would read as `kept` on the next run. */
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
