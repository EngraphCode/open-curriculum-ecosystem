import { interpreterScriptWords } from '../shell/interpreter-script.js';
import { segmentCommand, type ShellWord } from '../shell/shell-words.js';

/**
 * Every command a command line carries: each segment of the line, the bodies
 * of its command substitutions, and the script a shell interpreter in it is
 * given (read by the shell topic's interpreter-script module). Each nested
 * text is re-read as a command of its own, to a bounded depth.
 *
 * @packageDocumentation
 */

/** Judges one simple command by its words. */
export type SegmentTest = (words: readonly ShellWord[]) => boolean;

/** How deep a quoted script is re-read (`sh -c "bash -c '…'"`). */
export const MAX_NESTED_SCAN_DEPTH = 2;

/** The nested command texts one segment carries. */
export function nestedCommands(words: readonly ShellWord[]): readonly string[] {
  return [
    ...words.flatMap((word) => word.nested),
    ...interpreterScriptWords(words).map((word) => word.text),
  ];
}

/** Whether the test holds for a segment, or for a command nested in one. */
export function someCommand(
  segments: readonly (readonly ShellWord[])[],
  test: SegmentTest,
  depth = 0,
): boolean {
  return segments.some(
    (words) =>
      test(words) ||
      (depth < MAX_NESTED_SCAN_DEPTH &&
        nestedCommands(words).some((body) => someCommand(segmentCommand(body), test, depth + 1))),
  );
}
