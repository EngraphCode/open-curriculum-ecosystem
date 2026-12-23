import { err, ok, type Result } from '@oaknational/result';

export interface CliArgs {
  command: CliCommand;
  agentId: string;
  watch: boolean;
  remove: boolean;
}

const CLI_COMMANDS = [
  'status',
  'health',
  'worktrees',
  'log',
  'diff',
  'commit-ready',
  'preflight',
  'cleanup',
  'help',
] as const;

export type CliCommand = (typeof CLI_COMMANDS)[number];

const CLI_COMMAND_SET: ReadonlySet<string> = new Set(CLI_COMMANDS);
const HELP_OPTIONS: ReadonlySet<string> = new Set(['--help', '-h']);
const WATCH_OPTIONS: ReadonlySet<string> = new Set(['--watch', '-w']);
const REMOVE_OPTIONS: ReadonlySet<string> = new Set(['--remove']);
const NO_OPTIONS: ReadonlySet<string> = new Set();

export const HELP_TEXT = `claude-agent-ops — CLI for monitoring and managing Claude background agents

Commands:
  status [--watch]
  health
  worktrees
  log <id>
  diff [id]
  commit-ready
  preflight
  cleanup [--remove]
      List the .claude/worktrees/agent-* worktrees with no uncommitted change. With --remove,
      remove them, and prune git's records of missing worktrees. Read the list first: it can
      name worktrees of other live sessions. Removal also loses a worktree's ignored files,
      such as .env.local, and the commits of a detached worktree that are on no branch.
  help

--help or -h anywhere prints this text and does nothing else.`;

/**
 * Read the command line. A request for help anywhere wins over everything
 * else, and an option or argument that the command does not take is refused,
 * so nothing is done on a line that was not understood whole.
 */
export function parseCliArgs(argv: readonly string[]): Result<CliArgs, Error> {
  const [name = 'status', ...rest] = argv;
  if (name === 'help' || argv.some((word) => HELP_OPTIONS.has(word))) {
    return ok({ command: 'help', agentId: '', watch: false, remove: false });
  }
  if (!isCliCommand(name)) {
    return err(new Error(`Unknown command '${name}'`));
  }
  const refused = findRefusedWord(name, rest);
  if (refused !== undefined) {
    return err(new Error(`'${name}' does not take '${refused}'`));
  }
  return ok({
    command: name,
    agentId: rest.find((word) => !word.startsWith('-')) ?? '',
    watch: rest.some((word) => WATCH_OPTIONS.has(word)),
    remove: rest.some((word) => REMOVE_OPTIONS.has(word)),
  });
}

function findRefusedWord(command: CliCommand, words: readonly string[]): string | undefined {
  const options = optionsOf(command);
  const takesAgentId = command === 'log' || command === 'diff';
  const unknownOption = words.find((word) => word.startsWith('-') && !options.has(word));
  const operands = words.filter((word) => !word.startsWith('-'));
  return unknownOption ?? operands[takesAgentId ? 1 : 0];
}

function optionsOf(command: CliCommand): ReadonlySet<string> {
  if (command === 'status') {
    return WATCH_OPTIONS;
  }
  return command === 'cleanup' ? REMOVE_OPTIONS : NO_OPTIONS;
}

function isCliCommand(value: string): value is CliCommand {
  return CLI_COMMAND_SET.has(value);
}
