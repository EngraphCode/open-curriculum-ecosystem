import { runsGivenText, segmentGivenText } from './given-text.js';
import { segmentCommand, type ShellWord } from '../shell/shell-words.js';

/**
 * One command line as the Bash guard's match modes read it.
 *
 * @packageDocumentation
 */

type Segments = readonly (readonly ShellWord[])[];

/** The readings of one command line; each parsed one is made once, on first use, however many entries need it. */
export interface CommandReading {
  readonly command: string;
  readonly tokens: readonly string[];
  /** Whitespace-stripped and lower-cased, so spacing cannot smuggle a shape past a substring probe. */
  readonly stripped: string;
  /**
   * The line's commands, and its text as commands where something in it may run
   * that text. The order is a contract: the first holds the line as a shell may read
   * it, with a hash after a parenthesis read each way, and any after it is text with
   * its quoting blanked.
   */
  readonly commands: () => readonly Segments[];
}

/**
 * Split a shell command into simple whitespace-delimited tokens.
 *
 * Intentionally conservative: the blocked patterns in `policy.json` are plain
 * token sequences, so a lightweight tokenizer is sufficient.
 */
export function tokenizeCommand(command: string): string[] {
  return command.trim().split(/\s+/u).filter(Boolean);
}

/** Compute a value on first use and keep it. */
function once<T>(compute: () => T): () => T {
  let kept: { readonly value: T } | null = null;
  return () => (kept ??= { value: compute() }).value;
}

/**
 * The line; and, where a hash follows a parenthesis, also the line with that hash read as a zsh glob
 * flag's, and with it read as the start of a note in a substitution. A shell's options decide which.
 */
function readingsOfHash(command: string): readonly string[] {
  const asFlag = command.replaceAll(/\(#(?=[^\s()'"]+\))/gu, '(');
  const asNote = command.replaceAll(/\$\(#[^\n]*/gu, '$(');
  return [...new Set([command, asFlag, asNote])];
}

/** Read a command line for the match modes. */
export function readCommand(command: string): CommandReading {
  const segments = once(() => readingsOfHash(command).flatMap(segmentCommand));
  return {
    command,
    tokens: tokenizeCommand(command),
    stripped: command.toLowerCase().replaceAll(/\s+/gu, ''),
    commands: once(() =>
      runsGivenText(segments()) ? [segments(), segmentGivenText(command)] : [segments()],
    ),
  };
}
