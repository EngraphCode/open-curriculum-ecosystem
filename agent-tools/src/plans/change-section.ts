/**
 * One section of a page taken out, with every other line left as it was.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

const HEADING = /^ {0,3}##(?=\s|$)/u;
const FENCE = /^ {0,3}(`{3,}|~{3,})/u;
const COMMENT_START = '<!--';
const COMMENT_END = '-->';

/** What ends the block that a line opens and does not close, or nothing. */
function openedBy(line: string): string | undefined {
  const [, fence] = FENCE.exec(line) ?? [];
  const isComment = line.trimStart().startsWith(COMMENT_START) && !line.includes(COMMENT_END);
  return fence ?? (isComment ? COMMENT_END : undefined);
}

function isClosedBy(line: string, end: string): boolean {
  const text = line.trim();
  return end === COMMENT_END
    ? line.includes(end)
    : text.startsWith(end) && new Set(text).size === 1;
}

/** The place of each line that is a level-two heading, outside a fenced block and a comment. */
function headingsIn(lines: readonly string[]): readonly number[] {
  const found: number[] = [];
  let end: string | undefined;
  for (const [index, line] of lines.entries()) {
    if (end !== undefined) {
      end = isClosedBy(line, end) ? undefined : end;
    } else if (HEADING.test(line)) {
      found.push(index);
    } else {
      end = openedBy(line);
    }
  }
  return found;
}

/**
 * Take out a heading and all that is under it, up to the next heading of its
 * level. An error says why, after the heading.
 *
 * @param heading - The heading as the page has it, with its marks.
 */
export function removeSection(page: string, heading: string): Result<string, string> {
  const lines = page.split('\n');
  const headings = headingsIn(lines);
  const start = headings.find((index) => lines[index]?.trim() === heading);
  if (start === undefined) {
    return err('is not there');
  }
  // The end of the file's last line is no part of the last section.
  const last = lines.at(-1) === '' ? lines.length - 1 : lines.length;
  const next = headings.find((index) => index > start) ?? last;
  return ok([...lines.slice(0, start), ...lines.slice(next)].join('\n'));
}
