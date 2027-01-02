/**
 * Goes back through the versions of one file that git holds, for a file that cannot be read at a commit.
 *
 * @packageDocumentation
 */

import type { Result } from '@oaknational/result';

import type { OlderVersion, RefusedFile, TextFile } from './types.js';

/** What is asked of a repository. */
export interface Repository {
  /** What git answers, from the root of the repository. */
  readonly ask: (args: readonly string[]) => Result<string, Error>;
  /** What stood at a path at a commit. `undefined` where neither a file nor a link did. */
  readonly readAt: (
    commit: string,
    path: string,
  ) => Result<TextFile | RefusedFile | undefined, Error>;
}

const SHALLOW =
  'this clone does not have the whole history. Fetch it, by `git fetch --unshallow`, and check again.';

/** Say why git may not hold every version, or nothing where it holds them all. */
function whyNotAll({ ask }: Repository): string | undefined {
  const shallow = ask(['rev-parse', '--is-shallow-repository']);
  if (!shallow.ok) {
    return shallow.error.message;
  }
  return shallow.value.trim() === 'false' ? undefined : SHALLOW;
}

/**
 * Give the versions of a path, from the one at a commit to the first that there was, newest first.
 *
 * git is asked for each only when it is taken. A commit at which no file is there, since it was taken out, is passed over.
 */
export const olderVersions = (commit: string, repository: Repository) =>
  function* versionsOf(path: string): Generator<OlderVersion> {
    const log = repository.ask(['log', '--first-parent', '--format=%H', commit, '--', path]);
    if (!log.ok) {
      yield { unknown: log.error.message };
      return;
    }
    for (const older of log.value.split('\n').filter(Boolean)) {
      const file = repository.readAt(older, path);
      if (!file.ok) {
        yield { unknown: file.error.message };
      } else if (file.value !== undefined) {
        yield { commit: older, file: file.value };
      }
    }
    const unknown = whyNotAll(repository);
    if (unknown !== undefined) {
      yield { unknown };
    }
  };
