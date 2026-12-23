/**
 * One-line JSON parse for the vendor transcript readers.
 *
 * @remarks
 * A vendor transcript (Claude Code JSONL) carries one JSON object per line, and
 * an unparseable line is ordinary rather than exceptional: a file still being
 * written ends in a partial line, and a reader skips it and keeps going. This
 * helper returns `undefined` for such a line instead of throwing, so every
 * reader treats it alike and none needs a parse of its own. The value is
 * unchecked: the reader guards it before use.
 *
 * @packageDocumentation
 */

/**
 * Parse a single JSONL line.
 *
 * @param line - One line of a JSONL file.
 * @returns The parsed value, or `undefined` when the line is not valid JSON.
 */
export function parseJsonLine(line: string): unknown {
  try {
    const value: unknown = JSON.parse(line);
    return value;
  } catch {
    return undefined;
  }
}
