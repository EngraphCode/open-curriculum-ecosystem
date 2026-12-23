import { runsGivenText, segmentGivenText } from './given-text.js';
import { isTextOnlyLine } from './text-only-line.js';
import { scanCommand, type ShellWord } from '../shell/shell-words.js';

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
  /** The line's commands, and its text as commands where something in it may run that text. */
  readonly commands: () => readonly Segments[];
  /** The words of a line that only handles text, quoted text one word each; `null` for any other line. */
  readonly textOnlyWords: () => readonly string[] | null;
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

/** Read a command line for the match modes. */
export function readCommand(command: string): CommandReading {
  const scanned = once(() => scanCommand(command));
  const segments = (): Segments => scanned().segments;
  return {
    command,
    tokens: tokenizeCommand(command),
    stripped: command.toLowerCase().replaceAll(/\s+/gu, ''),
    commands: once(() =>
      runsGivenText(segments()) ? [segments(), segmentGivenText(command)] : [segments()],
    ),
    textOnlyWords: once(() =>
      isTextOnlyLine(command, scanned())
        ? segments()
            .flat()
            .map((word) => word.text)
        : null,
    ),
  };
}
