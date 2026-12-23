import { err, ok, type Result } from '@oaknational/result';

export interface CliArgs {
  command: CliCommand;
  remove: boolean;
}

const CLI_COMMANDS = ['health', 'preflight', 'cleanup', 'help'] as const;

export type CliCommand = (typeof CLI_COMMANDS)[number];

const CLI_COMMAND_SET: ReadonlySet<string> = new Set(CLI_COMMANDS);
const HELP_OPTIONS: ReadonlySet<string> = new Set(['--help', '-h']);
const REMOVE_OPTIONS: ReadonlySet<string> = new Set(['--remove']);
const NO_OPTIONS: ReadonlySet<string> = new Set();

export const HELP_TEXT = `claude-agent-ops — check the agent infrastructure and clean up leftover agent worktrees

Commands:
  health
  preflight
  cleanup [--remove]
      List the .claude/worktrees/agent-* worktrees with no uncommitted change. With --remove,
      remove them, and prune git's records of missing worktrees. Read the list first: it can
      name worktrees of other live sessions. Removal also loses a worktree's ignored files,
      such as .env.local, and the commits of a detached worktree that are on no branch.
  help

No command, or --help or -h anywhere, prints this text and does nothing else.`;

/**
 * Read the command line. No command is a request for help, and a request for
 * help anywhere wins over everything else. An option or argument that the
 * command does not take is refused, so nothing is done on a line that was not
 * understood whole.
 */
export function parseCliArgs(argv: readonly string[]): Result<CliArgs, Error> {
  const [name = 'help', ...rest] = argv;
  if (name === 'help' || argv.some((word) => HELP_OPTIONS.has(word))) {
    return ok({ command: 'help', remove: false });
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
    remove: rest.some((word) => REMOVE_OPTIONS.has(word)),
  });
}

/** No command takes an argument, so any word but one of its own options is refused. */
function findRefusedWord(command: CliCommand, words: readonly string[]): string | undefined {
  const options = command === 'cleanup' ? REMOVE_OPTIONS : NO_OPTIONS;
  const refused = words.filter((word) => !options.has(word));
  return refused.find((word) => word.startsWith('-')) ?? refused[0];
}

function isCliCommand(value: string): value is CliCommand {
  return CLI_COMMAND_SET.has(value);
}
