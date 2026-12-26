/**
 * What looks like front matter and is none, since something stands before it.
 *
 * @packageDocumentation
 */

import { MARKDOWN } from './html-pieces.js';
import { MARK, splitFile } from './split-file.js';

/** The lines between a mark that is not at the top and the next one, or the end of the file, those of code left empty. */
export interface LateFrontMatter {
  /** The line of the mark, counted from 1. */
  readonly line: number;
  readonly typed: string;
}

/** Every line of a page that Markdown shows as code, counted from 0. */
function linesOfCode(page: string): ReadonlySet<number> {
  return new Set(
    MARKDOWN.parse(page, {})
      .filter(({ type }) => type === 'fence' || type === 'code_block')
      .flatMap(({ map }) => {
        const [from, to] = map ?? [0, 0];
        return Array.from({ length: to - from }, (_, index) => from + index);
      }),
  );
}

/**
 * Give what stands after each mark further down than the first line, but in code, which shows an
 * example. Most of it is the text between two lines across a page: what it says is for the caller.
 */
export function lateFrontMatters(text: string): readonly LateFrontMatter[] {
  const { lines, isOpened, end } = splitFile(text);
  if (isOpened && end === -1) {
    return [];
  }
  // Front matter is no Markdown, so nothing in it opens a block of code.
  const start = isOpened ? end + 1 : 0;
  const page = lines.slice(start);
  const code = linesOfCode(page.join('\n'));
  const shown = page.map((line, index) => (code.has(index) ? '' : line));
  const marks = shown.flatMap((line, index) => (line.trim() === MARK ? [index] : []));
  return marks.map((mark, index) => ({
    line: start + mark + 1,
    typed: shown.slice(mark + 1, marks[index + 1]).join('\n'),
  }));
}
