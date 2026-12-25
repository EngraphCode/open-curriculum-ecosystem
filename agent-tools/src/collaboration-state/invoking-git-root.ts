import { defaultRunGit, describeGitFailure, type GitRunner } from './coordination-home.js';

/**
 * Resolve the root of the git worktree the CLI was INVOKED from.
 *
 * This is deliberately NOT the coordination home (F-138). A command that
 * reads or writes the shared collaboration state works at the primary
 * checkout, which every linked worktree shares (`resolveCoordinationHome`); a
 * command that works on the checked-out files, such as `skill-evals`, works
 * in the worktree the agent is actually in. Taking the first root for the
 * second would make a command run in a worktree read the primary's files.
 *
 * `git rev-parse --show-toplevel` from `cwd` names the invoking worktree's
 * top level — the primary checkout is the degenerate case where both roots
 * coincide.
 *
 * The default runner is the git runner shared with `resolveCoordinationHome`
 * — one canonical invocation shape for both root resolvers.
 *
 * @param cwd - the directory the CLI was invoked from.
 * @param runGit - git-runner seam; unit tests inject a fake, production
 *   omits it and the shared git runner runs.
 * @throws when git cannot resolve a working tree from `cwd` — the F-138 fail-loud
 *   guard. There is no fallback to the coordination home: a fallback is
 *   exactly the silent two-root collapse this module exists to prevent.
 */
export function resolveInvokingGitRoot(cwd: string, runGit: GitRunner = defaultRunGit): string {
  let topLevel: string;
  try {
    topLevel = runGit(['rev-parse', '--show-toplevel'], cwd);
  } catch (error) {
    throw new Error(
      `Unable to resolve the invoking git worktree root: git could not resolve a working tree from '${cwd}' ` +
        `(${describeGitFailure(error)}). ` +
        `There is no fallback to the coordination home. ` +
        `Run the command from inside the worktree it is to work on.`,
      { cause: error },
    );
  }

  const trimmed = topLevel.trim();
  if (trimmed.length === 0) {
    throw new Error(
      `Unable to resolve the invoking git worktree root: 'git rev-parse --show-toplevel' returned ` +
        `nothing for '${cwd}'. There is no fallback to the coordination home.`,
    );
  }
  return trimmed;
}
