import { someCommand } from './argv-nested.js';
import { asGivenText } from '../shell/given-text.js';
import { basename } from '../shell/interpreter-script.js';
import { segmentCommand, type ShellWord } from '../shell/shell-words.js';

/**
 * The text a command line may hand to something that runs it: a script on a
 * shell's standard input, by a here-document, a here-string or a pipe, a
 * script written to a file and then run, by a shell or by its own path once
 * `chmod` makes it executable, and the string `trap` keeps. The
 * guard does not follow the text to its reader: where a line names such a
 * reader, all of its text is read as commands.
 *
 * @packageDocumentation
 */

/** Commands that run text they are given, and `chmod`, which makes a file of it one to run. */
const TEXT_RUNNERS: ReadonlySet<string> = new Set([
  'sh',
  'bash',
  'zsh',
  'dash',
  'ksh',
  'ash',
  'mksh',
  'fish',
  'csh',
  'tcsh',
  'eval',
  'ssh',
  'su',
  'trap',
  'source',
  'chmod',
  '$SHELL',
  '${SHELL}',
]);

function namesTextRunner(words: readonly ShellWord[]): boolean {
  return words[0]?.text === '.' || words.some((word) => TEXT_RUNNERS.has(basename(word.text)));
}

/** Whether a command in the line runs text it is given, or makes a file executable. */
export function runsGivenText(segments: readonly (readonly ShellWord[])[]): boolean {
  return someCommand(segments, namesTextRunner);
}

/** The whole line read as commands, its quoted text and here-document bodies included. */
export function segmentGivenText(command: string): readonly (readonly ShellWord[])[] {
  return segmentCommand(asGivenText(command));
}
