/**
 * From the words of the `claude-agent-ops` command line to the action they
 * name. Everything the action works on is injected, so a test can read what
 * the worktree remover received for a given line.
 *
 * @packageDocumentation
 */
import { isErr } from '@oaknational/result';

import { cleanUpAgentWorktrees, type AgentWorktrees } from './claude-agent-ops-cleanup.js';
import { HELP_TEXT, parseCliArgs, type CliArgs, type CliCommand } from './claude-agent-ops-cli.js';

/** The actions whose work is done outside this file. */
export type InjectedCommand = Exclude<CliCommand, 'help' | 'cleanup'>;

export type CliHandler = (args: CliArgs) => void | Promise<void>;

export interface ClaudeAgentOpsCollaborators {
  /** Called only for `cleanup`, so that asking for help reads nothing. */
  readonly openWorktrees: () => AgentWorktrees;
  readonly handlers: Readonly<Record<InjectedCommand, CliHandler>>;
  readonly writeLine: (line: string) => void;
  readonly writeErrorLine: (line: string) => void;
}

/**
 * Run one command line and return its exit code: 0 when done, 1 when the
 * clean-up could not do all it was asked, 2 when the line was refused and
 * nothing was done.
 */
export async function runClaudeAgentOps(
  argv: readonly string[],
  collaborators: ClaudeAgentOpsCollaborators,
): Promise<number> {
  const { openWorktrees, handlers, writeLine, writeErrorLine } = collaborators;
  const parsed = parseCliArgs(argv);
  if (isErr(parsed)) {
    writeErrorLine(HELP_TEXT);
    writeErrorLine(`Error: ${parsed.error.message}`);
    return 2;
  }
  const args = parsed.value;
  if (args.command === 'help') {
    writeLine(HELP_TEXT);
    return 0;
  }
  if (args.command === 'cleanup') {
    const report = cleanUpAgentWorktrees(openWorktrees(), { remove: args.remove });
    report.lines.forEach((line) => writeLine(line));
    return report.failed ? 1 : 0;
  }
  await handlers[args.command](args);
  return 0;
}
