import { runsGivenText, segmentGivenText } from './given-text.js';
import { readCommandWord, type CommandWord } from './gh-command-word.js';
import { namesWithin, type LineReading } from './minted-names.js';
import { segmentCommand, type ShellWord } from '../shell/shell-words.js';

/**
 * One command line as the Bash guard's match modes read it.
 *
 * @packageDocumentation
 */

/** The commands one reading of the line finds, and how that reading was made. */
export interface ReadCommands {
  readonly segments: readonly (readonly ShellWord[])[];
  readonly reading: LineReading;
}

/** The readings of one command line; each parsed one is made once, on first use, however many entries need it. */
export interface CommandReading {
  readonly command: string;
  readonly tokens: readonly string[];
  /** Whitespace-stripped and lower-cased, so spacing cannot smuggle a shape past a substring probe. */
  readonly stripped: string;
  /**
   * The line's commands as a shell may read them, once for each way of reading a
   * hash after a parenthesis; and, where something in the line may run its text,
   * that text as commands, with the quoting blanked. Each is a reading of the
   * whole line, to be judged by itself: nothing found in one bears on another.
   */
  readonly commands: () => readonly ReadCommands[];
}

/** One simple command read by itself, with nothing before it on the line. */
export function commandOf(words: readonly ShellWord[]): CommandWord {
  return readCommandWord(words, {
    exported: false,
    repository: '',
    names: namesWithin(null),
    reading: 'line',
  });
}

/**
 * Split a shell command into simple whitespace-delimited tokens.
 *
 * Intentionally conservative: the blocked patterns in `policy.json` are plain
 * token sequences, so a lightweight tokenizer is sufficient.
 */
function tokenizeCommand(command: string): string[] {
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

function readCommands(command: string): readonly ReadCommands[] {
  const lines = readingsOfHash(command).map((line): ReadCommands => ({
    segments: segmentCommand(line),
    reading: 'line',
  }));
  return lines.some(({ segments }) => runsGivenText(segments))
    ? [...lines, { segments: segmentGivenText(command), reading: 'text' }]
    : lines;
}

/** Read a command line for the match modes. */
export function readCommand(command: string): CommandReading {
  return {
    command,
    tokens: tokenizeCommand(command),
    stripped: command.toLowerCase().replaceAll(/\s+/gu, ''),
    commands: once(() => readCommands(command)),
  };
}

/** Token-subsequence match: pattern tokens appear in order among command tokens. */
export function matchesTokenSubsequence(
  pattern: string,
  commandTokens: readonly string[],
): boolean {
  const patternTokens = tokenizeCommand(pattern);
  let patternIndex = 0;

  for (const commandToken of commandTokens) {
    if (commandToken === patternTokens[patternIndex]) {
      patternIndex += 1;
    }

    if (patternIndex === patternTokens.length) {
      return true;
    }
  }

  return false;
}
