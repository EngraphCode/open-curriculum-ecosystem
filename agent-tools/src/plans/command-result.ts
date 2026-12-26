/**
 * What a planning command is run with and leaves behind, and its run as a
 * process.
 *
 * @packageDocumentation
 */

import { inspect } from 'node:util';

import { finishRun } from '../core/terminal-output.js';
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
  /** What was thrown or reported underneath, where there is any. It is printed under the message. */
  readonly cause?: Error;
}

/** A command that could not do its work. */
export function couldNotRun({ name, message, cause }: CouldNotRunError): CommandResult {
  const underneath = cause === undefined ? [] : [`Underneath: ${cause.message.trimEnd()}`];
  return { exitCode: 2, output: [], errors: [`${name}: ${message}`, ...underneath] };
}

/** Why a command that found no rule could not run: it would find nothing wrong. */
export function noRuleIn(place: string): CouldNotRunError {
  return { name: 'no-rule', message: `There is no rule in ${place}, so nothing was checked.` };
}

/** Several results as one, with the worst of their exit codes. */
export function together(results: readonly CommandResult[]): CommandResult {
  const codes = new Set(results.map(({ exitCode }) => exitCode));
  const failed = codes.has(1) ? 1 : 0;
  return {
    exitCode: codes.has(2) ? 2 : failed,
    output: results.flatMap(({ output }) => output),
    errors: results.flatMap(({ errors }) => errors),
  };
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
    return couldNotRun({ name: 'defect', message: inspect(error) });
  }
}

/** Run a command as this process, in the folder that it was started in. */
export async function runAsProcess(
  command: (input: CommandInput) => Promise<CommandResult>,
): Promise<void> {
  finishRun(
    await resultOf(command, {
      argv: process.argv.slice(2),
      cwd: process.cwd(),
      fileSystem: nodeFileSystem,
    }),
  );
}
