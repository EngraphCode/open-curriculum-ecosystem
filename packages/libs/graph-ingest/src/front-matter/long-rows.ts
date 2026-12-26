/**
 * The rows of a table that have more cells than its header. Markdown shows no reader the cells that
 * are over, and the parser says nothing of them.
 *
 * @packageDocumentation
 */

import MarkdownIt, { type MarkdownIt as Parser, type Token } from 'markdown-it';

/** The parser's own reader of a table. */
const [readTable] = new MarkdownIt('zero')
  .disable('paragraph')
  .enable('table')
  .block.ruler.getRules('');

const TABLES = new MarkdownIt('zero').enable('table');

const LONG_ROWS = new WeakSet<Token>();

export const isLongRow = (token: Token): boolean => LONG_ROWS.has(token);

/** Have a parser note each long row as it reads a table, while the line of the row is at hand. */
export function keepingLongRows(markdown: Parser): Parser {
  markdown.block.ruler.at(
    'table',
    (state, from, end, isSilent) => {
      const before = state.tokens.length;
      const isRead = readTable?.(state, from, end, isSilent) === true;
      const tokens = state.tokens.slice(before);
      const width = tokens.filter(({ type }) => type === 'th_open').length;
      for (const token of tokens.filter(({ type }) => type === 'tr_open')) {
        const line = token.map?.[0] ?? from;
        const start = (state.bMarks[line] ?? 0) + (state.tShift[line] ?? 0);
        if (hasMoreCells(state.src.slice(start, state.eMarks[line]).trim(), width)) {
          LONG_ROWS.add(token);
        }
      }
      return isRead;
    },
    // What a table may break off, as the parser has it.
    { alt: ['paragraph', 'reference'] },
  );
  return markdown;
}

function hasMoreCells(row: string, width: number): boolean {
  const most = row.split('|').length;
  const counts = Array.from({ length: Math.max(most - width, 0) }, (_, index) => most - index);
  return counts.some((count) => hasCells(row, count));
}

/** The parser takes a row for a header only over a line of dashes with as many cells. */
const hasCells = (row: string, count: number): boolean =>
  TABLES.parse(`${row}\n${'|-'.repeat(count)}|\n`, {})[0]?.type === 'table_open';
