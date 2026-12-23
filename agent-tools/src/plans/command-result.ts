/**
 * What a planning command is run with and leaves behind, and its run as a
 * process.
 *
 * @packageDocumentation
 */

import { writeErrorLine, writeLine } from '../core/terminal-output.js';
import { nodeFileSystem, type PlanFileSystem } from './file-system.js';
import { ONTOLOGY_FOLDER } from './read-ontology.js';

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

/** A command that could not do its work. */
export function couldNotRun({
  name,
  message,
}: {
  readonly name: string;
  readonly message: string;
}): CommandResult {
  return { exitCode: 2, output: [], errors: [`${name}: ${message}`] };
}

/** A command that found no rule beside the ontology, and so would find nothing wrong. */
export const NO_RULE = couldNotRun({
  name: 'no-rule',
  message: `There is no rule in ${ONTOLOGY_FOLDER}, so nothing was checked.`,
});

/** A command that was called wrongly, answered with how it is called. */
export function wronglyCalled(message: string, usage: string): CommandResult {
  return { exitCode: 2, output: [], errors: [message, '', usage] };
}

/** Run a command as this process, in the folder that it was started in. */
export async function runAsProcess(
  command: (input: CommandInput) => Promise<CommandResult>,
): Promise<void> {
  const { exitCode, output, errors } = await command({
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
