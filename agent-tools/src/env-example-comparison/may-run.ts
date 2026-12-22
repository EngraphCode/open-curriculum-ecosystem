/**
 * Whether the comparison was started by a person at a terminal, as a guard against accident.
 */

/** Where the command was started from. */
export interface Caller {
  /** Whether Claude Code started the shell, which it marks with `CLAUDECODE`. */
  readonly insideClaudeCode: boolean;
  /** Whether the command's input and output are both a terminal. */
  readonly atTerminal: boolean;
}

/** Whether the command may read real env files for this caller. */
export function mayRun({ insideClaudeCode, atTerminal }: Caller): boolean {
  return atTerminal && !insideClaudeCode;
}
