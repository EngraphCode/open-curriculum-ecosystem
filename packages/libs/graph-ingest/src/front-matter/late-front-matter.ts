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

/**
 * Every line of a page that Markdown shows as code, counted from 0. A fence that is never closed
 * makes code of all that follows it, and shows no example, so its lines are not given.
 */
function linesOfCode(page: string): ReadonlySet<number> {
  // The last line is given an end too, so what a fence holds has one for each of its lines.
  return new Set(
    MARKDOWN.parse(`${page}\n`, {}).flatMap(({ type, map, content }) => {
      const [from, to] = map ?? [0, 0];
      const length = to - from;
      const isClosed = type === 'fence' && length === content.split('\n').length + 1;
      return isClosed || type === 'code_block'
        ? Array.from({ length }, (_, index) => from + index)
        : [];
    }),
  );
}

const isMark = (line: string): boolean => line.trim() === MARK;

/**
 * Give what stands after each mark further down than the first line, but in code that shows an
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
  if (!page.some(isMark)) {
    return [];
  }
  const code = linesOfCode(page.join('\n'));
  const shown = page.map((line, index) => (code.has(index) ? '' : line));
  const marks = shown.flatMap((line, index) => (isMark(line) ? [index] : []));
  return marks.map((mark, index) => ({
    line: start + mark + 1,
    typed: shown.slice(mark + 1, marks[index + 1]).join('\n'),
  }));
}
