/**
 * A page as Markdown shows it: its headings wherever they stand, where a reader sees text, and
 * what no reader sees.
 *
 * @packageDocumentation
 */

import MarkdownIt, { type Token } from 'markdown-it';

import { saysSomething } from './says-something.js';

/** Raw HTML is read, so that it can be told from text. */
const MARKDOWN = new MarkdownIt({ html: true });

/** A comment of HTML. The first two forms are whole comments too. */
const COMMENT = /<!--(?:>|->|[\s\S]*?--!?>)/gu;
/** A tag of HTML, with any `>` in the quotes of its attributes. */
const TAG = /<[a-z/!?](?:"[^"]*"|'[^']*'|[^'">])*>/giu;
/** What opens a heading of a level that a page's title and its sections have. */
const HEADING_TAG = /<h[12](?=[\s/>])/giu;
/** A box that is ticked, as the first text of an item of a list. */
const TICKED = /^\[[xX]\]\s/u;

const WORDS: ReadonlySet<string> = new Set(['text', 'code_inline', 'text_special']);
const BREAKS: ReadonlySet<string> = new Set(['softbreak', 'hardbreak']);

export interface PageHeading {
  readonly level: number;
  readonly words: string;
  /** The first line that is the heading's, and the first after it, counted from 0. */
  readonly from: number;
  readonly to: number;
}

/** Each line is counted from 0. */
export interface PageTokens {
  readonly headings: readonly PageHeading[];
  /** The lines on which text starts that a reader sees, headings left out. */
  readonly shownOn: readonly number[];
  /** The lines on which HTML opens a heading of the first or second level. */
  readonly htmlHeadingsOn: readonly number[];
  /** What is left of each line of a block of HTML once its comments are taken out. */
  readonly withoutComments: ReadonlyMap<number, string>;
  /** Each block that is opened and never closed. */
  readonly unclosed: readonly { readonly what: string; readonly line: number }[];
  readonly comments: number;
  readonly tickedBoxes: number;
}

interface Found extends PageTokens {
  readonly headings: PageHeading[];
  readonly shownOn: number[];
  readonly htmlHeadingsOn: number[];
  readonly withoutComments: Map<number, string>;
  readonly unclosed: { what: string; line: number }[];
  comments: number;
  tickedBoxes: number;
}

/** Read a page of Markdown. */
export function readPageTokens(page: string): PageTokens {
  const found: Found = {
    headings: [],
    shownOn: [],
    htmlHeadingsOn: [],
    withoutComments: new Map(),
    unclosed: [],
    comments: 0,
    tickedBoxes: 0,
  };
  const tokens = MARKDOWN.parse(page, {});
  // The cells of a table have no line of their own, and stand on that of their row.
  let line = 0;
  for (const [index, token] of tokens.entries()) {
    line = token.map?.[0] ?? line;
    if (token.type === 'inline') {
      readInline(token, { line, holder: tokens[index - 1], around: tokens[index - 2] }, found);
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
  /** What stands before that. */
  readonly around: Token | undefined;
}

function shownIn({ type, content }: Token): string {
  if (BREAKS.has(type)) {
    return ' ';
  }
  return WORDS.has(type) ? content : '';
}

function readInline({ children, content }: Token, place: Place, found: Found): void {
  const pieces = children ?? [];
  for (const piece of pieces.filter(({ type }) => type === 'html_inline')) {
    readHtml(piece.content, place.line, found);
  }
  const words = pieces.map(shownIn).join('');
  if (place.holder?.type === 'heading_open') {
    found.headings.push(headingOf(place.holder, words, place.line));
    return;
  }
  if (saysSomething(words)) {
    found.shownOn.push(place.line);
  }
  found.tickedBoxes += Number(isTicked(content, place));
}

const isTicked = (content: string, { around }: Place): boolean =>
  around?.type === 'list_item_open' && TICKED.test(content);

function headingOf({ tag, map }: Token, words: string, line: number): PageHeading {
  const [from, to] = map ?? [line, line + 1];
  return { level: Number(tag.slice(1)), words: words.trim(), from, to };
}

function readBlock({ type, content, map }: Token, line: number, found: Found): void {
  if (type === 'html_block') {
    const left = readHtml(content.replace(/\n$/u, ''), line, found);
    for (const [index, text] of left.split('\n').entries()) {
      found.withoutComments.set(line + index, text);
    }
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

/** Read what a piece of HTML shows and hides, and give it without its comments, line for line. */
function readHtml(html: string, line: number, found: Found): string {
  const left = html.replaceAll(COMMENT, (comment) => {
    found.comments += 1;
    return comment.replaceAll(/[^\n]/gu, '');
  });
  if (left.includes('<!--')) {
    found.unclosed.push({ what: 'comment', line });
    return left;
  }
  for (const { index } of left.matchAll(HEADING_TAG)) {
    found.htmlHeadingsOn.push(line + left.slice(0, index).split('\n').length - 1);
  }
  if (saysSomething(MARKDOWN.utils.unescapeAll(left.replaceAll(TAG, '')))) {
    found.shownOn.push(line);
  }
  return left;
}
