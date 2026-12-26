/** The two parts of a file that opens with front matter, as lines. */
export interface SplitFile {
  readonly lines: readonly string[];
  /** Whether the first line opens front matter. */
  readonly isOpened: boolean;
  /** Which line closes the front matter, counted from 0, or -1 where none does. */
  readonly end: number;
  /** The lines between the two marks. */
  readonly typed: readonly string[];
  /** The lines after the second mark. */
  readonly page: readonly string[];
}

/** The line that opens front matter, and closes it. */
export const MARK = '---';

/** Split a file, with its line endings made one kind first. */
export function splitFile(text: string): SplitFile {
  const lines = text.replaceAll(/\r\n?/gu, '\n').split('\n');
  const end = lines.findIndex((line, index) => index > 0 && line.trimEnd() === MARK);
  return {
    lines,
    isOpened: lines[0]?.trimEnd() === MARK,
    end,
    typed: end === -1 ? [] : lines.slice(1, end),
    page: end === -1 ? [] : lines.slice(end + 1),
  };
}
