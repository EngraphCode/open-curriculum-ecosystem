/**
 * What `planning-ontology:check` runs for the planning ontology: the cases, and the
 * list of themes against its page, in one process with one exit code.
 *
 * @packageDocumentation
 */

import { runCaseCommand } from './case-command.js';
import { readCaseFlags } from './case-flags.js';
import type { CommandInput, CommandResult } from './command-result.js';
import { checkThemes } from './themes.js';

/** Both results as one, with the higher exit code. */
function join(one: CommandResult, other: CommandResult): CommandResult {
  const { exitCode } = one.exitCode > other.exitCode ? one : other;
  return {
    exitCode,
    output: [...one.output, ...other.output],
    errors: [...one.errors, ...other.errors],
  };
}

/** Do what is asked. Where that is a run of cases, compare the themes with their page too. */
export async function runValidateCommand(input: CommandInput): Promise<CommandResult> {
  const asked = readCaseFlags(input.argv);
  const result = await runCaseCommand(input);
  return asked.ok && asked.value.kind === 'cases' ? join(result, await checkThemes(input)) : result;
}
