/**
 * What a planning command is run with and leaves behind, and its run as a
 * process.
 *
 * @packageDocumentation
 */

import { writeErrorLine, writeLine } from '../core/terminal-output.js';
import { nodeFileSystem, type PlanFileSystem } from './file-system.js';

/** What a command is run with. */
export interface CommandInput {
  readonly argv: readonly string[];
  /** The repository's root. */
  readonly cwd: string;
  readonly fileSystem: PlanFileSystem;
}

/** What a command leaves behind: 0 with nothing wrong, 1 with a fault, 2 when it could not run. */
export interface CommandResult {
  readonly exitCode: 0 | 1 | 2;
  readonly output: readonly string[];
  readonly errors: readonly string[];
}

/** Why a command could not do its work. */
export interface CouldNotRunError {
  readonly name: string;
  readonly message: string;
  /** What was thrown or reported underneath, where there is any. It is not printed. */
  readonly cause?: Error;
}

/** A command that could not do its work. */
export function couldNotRun({ name, message }: CouldNotRunError): CommandResult {
  return { exitCode: 2, output: [], errors: [`${name}: ${message}`] };
}

/** Why a command that found no rule could not run: it would find nothing wrong. */
export function noRuleIn(place: string): CouldNotRunError {
  return { name: 'no-rule', message: `There is no rule in ${place}, so nothing was checked.` };
}

/** A command that was called wrongly, answered with how it is called. */
export function wronglyCalled(message: string, usage: string): CommandResult {
  return { exitCode: 2, output: [], errors: [message, '', usage] };
}

/**
 * Run a command, and turn what it throws into a result.
 *
 * A command throws only where it has a defect. Left alone, that would end the
 * process with 1, which says that a plan is at fault.
 */
export async function resultOf(
  command: (input: CommandInput) => Promise<CommandResult>,
  input: CommandInput,
): Promise<CommandResult> {
  try {
    return await command(input);
  } catch (error) {
    const said = error instanceof Error ? (error.stack ?? error.message) : String(error);
    return couldNotRun({ name: 'defect', message: said });
  }
}

/** Run a command as this process, in the folder that it was started in. */
export async function runAsProcess(
  command: (input: CommandInput) => Promise<CommandResult>,
): Promise<void> {
  const { exitCode, output, errors } = await resultOf(command, {
    argv: process.argv.slice(2),
    cwd: process.cwd(),
    fileSystem: nodeFileSystem,
  });
  output.forEach((line) => {
    writeLine(line);
  });
  errors.forEach((line) => {
    writeErrorLine(line);
  });
  process.exitCode = exitCode;
}
