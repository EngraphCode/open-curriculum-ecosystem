/**
 * How git is asked about main, and what is said where it gives no answer.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import type { CouldNotRunError } from './command-result.js';

/** A checkout, and main as it is asked for. */
export interface Compared {
  /** The top folder of the checkout. */
  readonly top: string;
  /** Main, by the name of a branch. */
  readonly against: string;
  readonly runGit: GitRunner;
}

/** Refuse the run, with what to do. */
export const refuse = (
  name: string,
  message: string,
  cause?: Error,
): Result<never, CouldNotRunError> =>
  err(cause === undefined ? { name, message } : { name, message, cause });

/** Say that git could not be asked, and how to see why. */
export const gitFails = (
  { top }: Pick<Compared, 'top'>,
  what: string,
  cause: Error,
): Result<never, CouldNotRunError> =>
  refuse(
    'main-not-read',
    `git does not say ${what} in ${top}, so the plans cannot be compared with those of main. Run \`git status\` and \`git fetch origin\` there, and mend what they say.`,
    cause,
  );

/** Ask git for one thing, and give what it prints with no space around it. */
export function ask(
  { top, runGit }: Compared,
  args: readonly string[],
  what: string,
): Result<string, CouldNotRunError> {
  const said = runGit(args, top);
  return said.ok ? ok(said.value.trim()) : gitFails({ top }, what, said.error);
}

/** Git ends with 1 where there is no merge base, or no branch is checked out, and with more where it could not look. */
export const isNoneFound = (error: Error): boolean => 'status' in error && error.status === 1;
