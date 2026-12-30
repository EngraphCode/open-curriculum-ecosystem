import { countNow } from '../claude/alignment-check/count.js';
import { nodeCheckPorts, nodeWatchPorts } from '../claude/alignment-check/node-io.js';
import type { CheckInput } from '../claude/alignment-check/ports.js';
import { SETTINGS_FILE } from '../claude/alignment-check/settings.js';
import { watchAlignmentCheck } from '../claude/alignment-check/watch.js';
import { readAnswerArguments, readGoalArguments } from '../claude/goal-gate/arguments.js';
import { answerDrift, goalInHandWords, setGoal } from '../claude/goal-gate/commands.js';
import { resolveInvokingGitRoot } from '../collaboration-state/invoking-git-root.js';
import type { AgentToolsCliInput, AgentToolsCliResult } from './agent-tools-cli-types.js';

/** What `agent-tools alignment-check --help` prints. */
export const ALIGNMENT_CHECK_HELP_TEXT = [
  'Usage: agent-tools alignment-check watch',
  '       agent-tools alignment-check count',
  '       agent-tools alignment-check goal set --goal <n> --plan <file> --words "<words>" --at <time>',
  '       agent-tools alignment-check goal show',
  '       agent-tools alignment-check answer --piece <n> --stopped|--wrong|--asked "<words>"',
  '',
  'watch: wait for the next goal alignment check, print its report and end. Start it in the',
  'background: its end wakes an idle session. It asks every ten minutes whether a check is',
  'due, as the hook does at an event, and at most one watch runs in a checkout.',
  '',
  'It ends with a line of its own where a check gave no report, and after two looks in a row,',
  'a minimum wait apart, that found nothing moved: no push, no changed pull request, and no',
  'commit or edit in a worktree. It ends too where what stands still holds something new.',
  '',
  'count: count now what stands still (unpushed branches, pushed branches with no open pull',
  'request, idle worktrees and open pull requests), print it and end. It starts no agent, and',
  'changes nothing that the check remembers.',
  '',
  'goal set: set the one goal that this session works towards. <file> is the whole path of the',
  "delivery plan that carries it, <words> are the human engineer's that gave the goal, and <time>",
  'is when they gave them, as 2000-01-01T09:00:00Z. From then on, this session and its agents',
  'start an agent only for a work plan of that delivery plan: its prompt holds the line',
  '"Work plan: <file name>", or "Goal: <n>" for a planner.',
  '',
  'goal show: print the goal in hand, its plan, and the drift that waits for an answer.',
  '',
  'answer: answer one piece of drift that a report named. No agent starts until each has one:',
  '  --stopped "<what ended>", --wrong "<what shows that the report is wrong>", or',
  '  --asked "<the question put to the human engineer>", also where they ordered the work.',
  '',
  'Run goal and answer in the primary checkout, where the session runs. They end with 0 when it',
  'is done, 1 when it is refused, with the reason, and 2 when they are typed wrongly.',
  '',
  `What both look at stands in ${SETTINGS_FILE}, which git ignores.`,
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
  const act = actionOf(action, rest);
  return act === undefined
    ? misused('its actions are watch, count, goal set, goal show and answer')
    : act({ environment: process.env, checkout: resolveInvokingGitRoot(input.cwd) });
}

/** What an action does in a checkout. */
type Act = (check: CheckInput) => AgentToolsCliResult | Promise<AgentToolsCliResult>;

/** What was typed, as something to do, or `undefined` where it is no action. */
function actionOf(action: string | undefined, rest: readonly string[]): Act | undefined {
  const [verb, ...flags] = rest;
  if (action === 'answer') {
    return ({ checkout }) => answer(rest, checkout);
  }
  if (action === 'goal' && verb === 'set') {
    return (check) => goalSet(flags, check);
  }
  if (action === 'goal' && verb === 'show' && flags.length === 0) {
    return ({ checkout }) => done(goalInHandWords(checkout, nodeCheckPorts));
  }
  if (rest.length > 0) {
    return undefined;
  }
  return new Map<string | undefined, Act>([
    ['watch', watch],
    ['count', count],
  ]).get(action);
}

function done(stdout: string): AgentToolsCliResult {
  return { exitCode: 0, stdout, stderr: '' };
}

/** What was asked for was refused, with the reason. */
function refused(why: string): AgentToolsCliResult {
  return { exitCode: 1, stdout: '', stderr: `alignment-check: ${why}\n` };
}

/** The command was typed wrongly. */
function misused(why: string): AgentToolsCliResult {
  return {
    exitCode: 2,
    stdout: '',
    stderr: `alignment-check: ${why}\n\n${ALIGNMENT_CHECK_HELP_TEXT}\n`,
  };
}

/** The action `goal set`, for the session that the environment names. */
async function goalSet(flags: readonly string[], check: CheckInput): Promise<AgentToolsCliResult> {
  const request = readGoalArguments(flags);
  if (!request.ok) {
    return misused(request.error);
  }
  const session = check.environment.PRACTICE_AGENT_SESSION_ID_CLAUDE;
  const set = await setGoal({ ...request.value, session }, check, nodeCheckPorts);
  return set.ok ? done(set.value) : refused(set.error);
}

/** The action `answer`. */
function answer(flags: readonly string[], checkout: string): AgentToolsCliResult {
  const given = readAnswerArguments(flags);
  if (!given.ok) {
    return misused(given.error);
  }
  const answered = answerDrift(given.value, checkout, nodeCheckPorts);
  return answered.ok ? done(answered.value) : refused(answered.error);
}

/** The action `count`: its words, or an exit of 1 where the settings cannot be used. */
async function count(check: CheckInput): Promise<AgentToolsCliResult> {
  const counted = await countNow(check, nodeCheckPorts);
  return counted.ok
    ? { exitCode: 0, stdout: counted.value, stderr: '' }
    : { exitCode: 1, stdout: '', stderr: counted.error };
}

/** The action `watch`: what it ended with, or an exit of 1 where another watch runs. */
async function watch(check: CheckInput): Promise<AgentToolsCliResult> {
  const end = await watchAlignmentCheck(check, nodeWatchPorts());
  return end.watched
    ? { exitCode: 0, stdout: end.message, stderr: '' }
    : { exitCode: 1, stdout: '', stderr: end.message };
}
