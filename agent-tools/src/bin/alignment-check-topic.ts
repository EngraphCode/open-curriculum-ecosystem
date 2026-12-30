import { nodeWatchPorts } from '../claude/alignment-check/node-io.js';
import { SETTINGS_FILE } from '../claude/alignment-check/settings.js';
import { watchAlignmentCheck } from '../claude/alignment-check/watch.js';
import { resolveInvokingGitRoot } from '../collaboration-state/invoking-git-root.js';
import type { AgentToolsCliInput, AgentToolsCliResult } from './agent-tools-cli-types.js';

/** What `agent-tools alignment-check --help` prints. */
export const ALIGNMENT_CHECK_HELP_TEXT = [
  'Usage: agent-tools alignment-check watch',
  '',
  'Wait for the next goal alignment check, print its report and end. Start it in the',
  'background: its end wakes an idle session. It asks every ten minutes whether a check is',
  'due, as the hook does at an event, and at most one watch runs in a checkout.',
  '',
  'It ends with a line of its own where a check gave no report, and after two looks in a row,',
  'a minimum wait apart, that found nothing moved: no push, no changed pull request, and no',
  'commit or edit in a worktree.',
  '',
  `What it looks at stands in ${SETTINGS_FILE}, which git ignores.`,
].join('\n');

/**
 * The `alignment-check` topic's handler for the unified entrypoint.
 *
 * @remarks
 * The state is that of the checkout it is run in, which is the one that the hook serves. The process's
 * whole environment is read here, since the dispatcher's holds no `PATH`; the check hands on to its agent
 * only the variables that it names.
 */
export async function runAlignmentCheckTopic(
  input: AgentToolsCliInput,
  args: readonly string[],
): Promise<AgentToolsCliResult> {
  const [action, ...rest] = args;
  if (action === '--help' || action === '-h') {
    return { exitCode: 0, stdout: `${ALIGNMENT_CHECK_HELP_TEXT}\n`, stderr: '' };
  }
  if (action !== 'watch' || rest.length > 0) {
    return {
      exitCode: 2,
      stdout: '',
      stderr: `alignment-check: its one action is watch, with no arguments\n\n${ALIGNMENT_CHECK_HELP_TEXT}\n`,
    };
  }
  const checkout = resolveInvokingGitRoot(input.cwd);
  const end = await watchAlignmentCheck({ environment: process.env, checkout }, nodeWatchPorts());
  return end.watched
    ? { exitCode: 0, stdout: end.message, stderr: '' }
    : { exitCode: 1, stdout: '', stderr: end.message };
}
