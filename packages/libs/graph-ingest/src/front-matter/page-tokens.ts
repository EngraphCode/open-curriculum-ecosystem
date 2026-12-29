/**
 * A page as Markdown shows it: its headings wherever they stand, where a reader sees text, and
 * what no reader sees.
 *
 * @packageDocumentation
 */

import type { Token } from 'markdown-it';

import {
  COMMENT_MARK,
  htmlPieces,
  linesBefore,
  MARKDOWN,
  readHtml,
  withoutPieces,
  type HtmlPiece,
} from './html-pieces.js';
import { isLongRow } from './long-rows.js';
import { saysSomething } from './says-something.js';

/** A box that is ticked, typed or as one character: ☑, ☒, ✅, 🗷 or 🗹. */
const TICKED = /\[\s*[xX]\s*\]|[\u2611\u2612\u2705\u{1F5F7}\u{1F5F9}]/gu;

const WORDS: ReadonlySet<string> = new Set(['text', 'code_inline', 'text_special']);
const BREAKS: ReadonlySet<string> = new Set(['softbreak', 'hardbreak']);

export interface PageHeading {
  readonly level: number;
  readonly words: string;
  /** The first line that is the heading's, and the first after it, counted from 0. */
  readonly from: number;
  readonly to: number;
  /** Whether a line under it makes it a heading, and no `#` before it. */
  readonly isUnderlined: boolean;
}

/** Each line is counted from 0. */
export interface PageTokens {
  /** All that the parser gives. */
  readonly tokens: readonly Token[];
  readonly headings: readonly PageHeading[];
  /** The lines on which text starts that a reader sees, headings left out. */
  readonly shownOn: readonly number[];
  /** Each line that holds HTML other than a comment, and each block of it by one line. */
  readonly html: readonly HtmlPlace[];
  /** The page as it was typed, without its comments. A line of text that held nothing else is gone. */
  readonly typed: readonly (string | undefined)[];
  /** Each block that is opened and never closed. */
  readonly unclosed: readonly { readonly what: string; readonly line: number }[];
  /** Each row of a table that has more cells than its header, so that a reader does not see them all. */
  readonly longRows: readonly number[];
  readonly comments: number;
  readonly tickedBoxes: number;
}

interface HtmlPlace {
  readonly line: number;
  /** Whether a comment opens the block, so that Markdown takes what follows it for HTML. */
  readonly isAfterComment: boolean;
}

interface Found extends PageTokens {
  readonly headings: PageHeading[];
  readonly shownOn: number[];
  readonly html: HtmlPlace[];
  readonly typed: (string | undefined)[];
  readonly unclosed: { what: string; line: number }[];
  readonly longRows: number[];
  comments: number;
  tickedBoxes: number;
  /** How far a line has been read, since the cells of a table share one. */
  readUpTo: { readonly line: number; readonly column: number };
}

/** Read a page of Markdown. */
export function readPageTokens(page: string): PageTokens {
  const tokens = MARKDOWN.parse(page, {});
  const found: Found = {
    tokens,
    headings: [],
    shownOn: [],
    html: [],
    typed: page.replace(/\n$/u, '').split('\n'),
    unclosed: [],
    longRows: [],
    comments: 0,
    tickedBoxes: 0,
    readUpTo: { line: 0, column: 0 },
  };
  // The cells of a table have no line of their own, and stand on that of their row.
  let line = 0;
  for (const [index, token] of tokens.entries()) {
    line = token.map?.[0] ?? line;
    if (token.type === 'inline') {
      readInline(token, { line, holder: tokens[index - 1] }, found);
    } else {
      readBlock(token, line, found);
    }
  }
  return found;
}

/** Where a piece of text stands. */
interface Place {
  readonly line: number;
  /** What opens the heading, the paragraph or the cell that holds it. */
  readonly holder: Token | undefined;
}

function shownIn({ type, content }: Token): string {
  if (BREAKS.has(type)) {
    return ' ';
  }
  return WORDS.has(type) ? content : '';
}

/** Whether a reader sees a letter or a digit in the words of one line or cell. */
export const showsWords = (text: string): boolean =>
  saysSomething((MARKDOWN.parseInline(text, {})[0]?.children ?? []).map(shownIn).join(''));

function readInline({ children, content }: Token, place: Place, found: Found): void {
  const { line, holder } = place;
  const pieces = children ?? [];
  const html = htmlPieces(pieces);
  for (const { from } of html.filter(({ isComment }) => !isComment)) {
    found.html.push({ line: line + linesBefore(content, from), isAfterComment: false });
  }
  takeOutComments(html, { content, line, isCell: isCell(place), isText: true }, found);
  const words = pieces.map(shownIn).join('');
  found.tickedBoxes += tickedIn(pieces);
  if (holder?.type === 'heading_open') {
    found.headings.push(headingOf(holder, words, line));
    return;
  }
  if (saysSomething(words)) {
    found.shownOn.push(line);
  }
}

const isCell = ({ holder }: Place): boolean =>
  holder?.type === 'td_open' || holder?.type === 'th_open';

/** Count the ticked boxes that a reader sees. What stands in code is an example. */
const tickedIn = (pieces: readonly Token[]): number => {
  const shown = pieces.map((piece) => (piece.type === 'code_inline' ? '`' : shownIn(piece)));
  return [...shown.join('').matchAll(TICKED)].length;
};

function headingOf({ tag, map, markup }: Token, words: string, line: number): PageHeading {
  const [from, to] = map ?? [line, line + 1];
  return {
    level: Number(tag.slice(1)),
    words: words.trim(),
    from,
    to,
    isUnderlined: !markup.startsWith('#'),
  };
}

function readBlock(token: Token, line: number, found: Found): void {
  const { type, content, map } = token;
  if (isLongRow(token)) {
    found.longRows.push(line);
  }
  if (type === 'html_block') {
    readHtmlBlock(content.replace(/\n$/u, ''), line, found);
    return;
  }
  if (type !== 'fence' && type !== 'code_block') {
    return;
  }
  if (saysSomething(content)) {
    found.shownOn.push(line);
  }
  if (type === 'fence' && !isClosed(content, map)) {
    found.unclosed.push({ what: 'fenced block', line });
  }
}

/** A fence that is closed takes two lines more than what stands in it, and one that is not takes one. */
function isClosed(content: string, map: Token['map']): boolean {
  const [from, to] = map ?? [0, 0];
  return to - from === content.split('\n').length + 1;
}

/** Read what a block of HTML shows and hides. */
function readHtmlBlock(content: string, line: number, found: Found): void {
  const tokens = readHtml(content);
  const html = htmlPieces(tokens);
  const left = withoutPieces(content, html);
  const open = left.indexOf(COMMENT_MARK);
  if (open !== -1) {
    found.unclosed.push({ what: 'comment', line: line + linesBefore(left, open) });
  }
  const isAfterComment = content.trimStart().startsWith(COMMENT_MARK);
  const at = isAfterComment ? otherHtml(content, html, left) : 0;
  if (at !== -1 && open === -1) {
    found.html.push({ line: line + linesBefore(content, at), isAfterComment });
  }
  if (saysSomething(tokens.map(shownIn).join(''))) {
    found.shownOn.push(line);
  }
  takeOutComments(html, { content, line, isCell: false, isText: false }, found);
}

/** Where a block that a comment opens holds other HTML, whole or cut short, or -1. */
function otherHtml(content: string, html: readonly HtmlPiece[], left: string): number {
  const other = html.find(({ isComment }) => !isComment);
  return other?.from ?? (left.includes('<') ? content.length : -1);
}

/** Some text that the parser gave, and the line of the page on which it starts. */
interface Source {
  readonly content: string;
  readonly line: number;
  readonly isCell: boolean;
  readonly isText: boolean;
}

/** Count the comments of a text, and take them out of the lines as they were typed. */
function takeOutComments(html: readonly HtmlPiece[], source: Source, found: Found): void {
  const comments = html.filter(({ isComment }) => isComment);
  found.comments += comments.length;
  const kept = withoutPieces(source.content, comments).split('\n');
  for (const [index, was] of source.content.split('\n').entries()) {
    takeOut(was, kept[index] ?? '', { ...source, line: source.line + index }, found);
  }
}

function takeOut(was: string, kept: string, { line, isCell, isText }: Source, found: Found): void {
  // In a cell of a table, the parser gives a bar without the backslash that was typed before it.
  const asTyped = (text: string): string =>
    isCell ? text.trim().replaceAll('|', String.raw`\|`) : text.trim();
  const typed = found.typed[line] ?? '';
  const from = typed.indexOf(
    asTyped(was),
    found.readUpTo.line === line ? found.readUpTo.column : 0,
  );
  const before = typed.slice(0, Math.max(from, 0)) + asTyped(kept);
  found.readUpTo = { line, column: before.length };
  if (was !== kept) {
    const left = from === -1 ? before : before + typed.slice(from + asTyped(was).length);
    found.typed[line] = isText && left.trim() === '' ? undefined : left;
  }
}
