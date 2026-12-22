import { nodeLogSink } from '../skill-use/log-sink-node.js';
import { checkoutsFromGit } from '../skill-use/primary-checkout.js';
import { runWorktreeEnvCli } from '../worktree-env/cli.js';
import { nodeEnvFiles } from '../worktree-env/env-files-node.js';
import type { AgentToolsCliInput, AgentToolsCliResult } from './agent-tools-cli-types.js';

/**
 * The `worktree-env` topic's handler for the unified entrypoint.
 *
 * @remarks
 * Git names both checkouts. The dispatcher's `repoRoot` is not consulted: it
 * can be a coordination home in a different repository, and secrets are copied
 * only between checkouts of one.
 */
export function runWorktreeEnvTopic(
  input: AgentToolsCliInput,
  args: readonly string[],
): AgentToolsCliResult {
  return runWorktreeEnvCli({
    argv: args,
    cwd: input.cwd,
    listCheckouts: () => checkoutsFromGit(input.cwd),
    checkIgnored: nodeLogSink.checkIgnored,
    files: nodeEnvFiles,
  });
}
