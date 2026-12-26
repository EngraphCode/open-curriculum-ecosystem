/**
 * What a place in a Markdown text stands under: its headings, the words that lead in to its list,
 * and the paragraph round it.
 *
 * @packageDocumentation
 */

/** A list item, a table row, or a line that goes on inside one. */
const IN_LIST = /^(?:\s*(?:[-*+]|\d+[.)])\s|\s*\||\s+\S)/;

const isBlank = (line: string | undefined): boolean => (line ?? '').trim() === '';

/** Whether a line may stand inside a list or table: the blank lines between its parts may. */
const inList = (line: string): boolean => isBlank(line) || IN_LIST.test(line);

const headingLevel = (line: string): number => /^#{1,6}(?=\s)/.exec(line)?.[0].length ?? 0;

/** The marks of the code block that is open after a line, or nothing. */
function fenceAfter(line: string, open: string): string {
  const marks = /^\s*(`{3,}|~{3,})/.exec(line)?.[1] ?? '';
  if (open === '') {
    return marks;
  }
  return marks.startsWith(open) && line.trim() === marks ? '' : open;
}

/** The headings that the line at `index` (from 0) stands under, outermost first. */
export function headingsAbove(lines: readonly string[], index: number): readonly string[] {
  let open: { level: number; title: string }[] = [];
  let fence = '';
  for (const [i, line] of lines.slice(0, index + 1).entries()) {
    fence = fenceAfter(line, fence);
    const level = fence === '' ? headingLevel(line) : 0;
    if (level > 0) {
      open = open.filter((heading) => heading.level < level);
      open = i < index ? [...open, { level, title: line.trim() }] : open;
    }
  }
  return open.map((heading) => heading.title);
}

/** The paragraph just above the list or table that the line at `index` is in, or null. */
export function leadInAbove(lines: readonly string[], index: number): string | null {
  const start = lines.findIndex((line, i) => i >= index && !isBlank(line));
  if (start === -1 || !inList(lines[start] ?? '')) {
    return null;
  }
  const last = lines.slice(0, start).findLastIndex((line) => !inList(line));
  const before = lines.slice(0, last + 1).findLastIndex(inList);
  const words = lines.slice(before + 1, last + 1).map((line) => line.trim());
  return words.length === 0 || headingLevel(words.at(-1) ?? '') > 0 ? null : words.join(' ');
}

/** The first and last line (from 1) of the unbroken block of text round some lines. */
export function paragraphRound(
  lines: readonly string[],
  first: number,
  last: number,
): { readonly first: number; readonly last: number } {
  let from = first;
  let to = last;
  while (from > 1 && !isBlank(lines[from - 2])) {
    from -= 1;
  }
  while (to < lines.length && !isBlank(lines[to])) {
    to += 1;
  }
  return { first: from, last: to };
}
