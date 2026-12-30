/**
 * The local branches of a clone that GitHub does not hold whole.
 *
 * @packageDocumentation
 */

import { ok, type Result } from '@oaknational/result';

import type { HeadsOnGitHub } from './github-now.js';
import { type CommandContext, git, linesOf } from './look.js';

/** The heads on GitHub whose commits a clone has. */
export interface HeadsInClone {
  readonly heads: HeadsOnGitHub;
  /** How many commits at heads on GitHub the clone lacks. */
  readonly leftOut: number;
}

/**
 * The local branches with a commit that no branch on GitHub holds.
 *
 * @remarks
 * It fails as a whole where the clone lacks one of the commits; {@link headsInClone} leaves those out.
 */
export async function unpushedBranches(
  folder: string,
  { commits }: HeadsOnGitHub,
  context: CommandContext,
): Promise<Result<readonly string[], string>> {
  const printed = await git(
    folder,
    [
      'for-each-ref',
      '--format=%(refname:lstrip=2)',
      ...commits.map((commit) => `--no-merged=${commit}`),
      'refs/heads',
    ],
    context,
  );
  return printed.ok ? ok(linesOf(printed.value)) : printed;
}

/** Leave out the commits that the clone lacks, as it does until its next fetch. */
export async function headsInClone(
  folder: string,
  heads: HeadsOnGitHub,
  context: CommandContext,
): Promise<Result<HeadsInClone, string>> {
  if (heads.commits.length === 0) {
    return ok({ heads, leftOut: 0 });
  }
  const printed = await git(
    folder,
    ['rev-list', '--no-walk', '--ignore-missing', ...heads.commits],
    context,
  );
  if (!printed.ok) {
    return printed;
  }
  const held = new Set(linesOf(printed.value));
  const commits = heads.commits.filter((commit) => held.has(commit));
  return ok({ heads: { ...heads, commits }, leftOut: heads.commits.length - commits.length });
}
