/**
 * The pieces of HTML in a text of Markdown, as the parser finds them, and where each one starts.
 *
 * @packageDocumentation
 */

import MarkdownIt, { type MarkdownIt as Parser, type Token } from 'markdown-it';

import { keepingLongRows } from './long-rows.js';

/** A comment, a tag, or an instruction such as `<?log done?>`. */
export interface HtmlPiece {
  /** Where it starts in the text that was parsed. */
  readonly from: number;
  readonly content: string;
  readonly isComment: boolean;
}

/** What opens a comment. */
export const COMMENT_MARK = '<!--';

/** The parser's own reader of one piece of HTML inside a line. */
const [readPiece] = new MarkdownIt('zero', { html: true })
  .disable('text')
  .enable('html_inline')
  .inline.ruler.getRules('');

/** The parser gives a piece no place of its own, so its start is kept here as it is read. */
const STARTS = new WeakMap<Token, number>();

function keepingStarts(markdown: Parser): Parser {
  markdown.inline.ruler.at('html_inline', (state, isSilent) => {
    const from = state.pos;
    const isRead = readPiece?.(state, isSilent) === true;
    const token = state.tokens.at(-1);
    if (isRead && !isSilent && token !== undefined) {
      STARTS.set(token, from);
    }
    return isRead;
  });
  return markdown;
}

export const MARKDOWN = keepingLongRows(keepingStarts(new MarkdownIt({ html: true })));

/** Inside a block of HTML nothing is Markdown, and backticks make no code. */
const HTML = keepingStarts(
  new MarkdownIt('zero', { html: true }).enable(['html_inline', 'entity']),
);

/** Read a block of HTML into its pieces and the text between them. */
export const readHtml = (html: string): readonly Token[] =>
  HTML.parseInline(html, {})[0]?.children ?? [];

export function htmlPieces(tokens: readonly Token[]): readonly HtmlPiece[] {
  return tokens
    .filter(({ type }) => type === 'html_inline')
    .map((token) => ({
      from: STARTS.get(token) ?? 0,
      content: token.content,
      isComment: token.content.startsWith(COMMENT_MARK),
    }));
}

/** A text without some of its pieces, line for line. */
export function withoutPieces(text: string, pieces: readonly HtmlPiece[]): string {
  return pieces.reduceRight(
    (left, { from, content }) =>
      left.slice(0, from) + content.replaceAll(/[^\n]/gu, '') + left.slice(from + content.length),
    text,
  );
}

/** How many lines end before a place in a text. */
export const linesBefore = (text: string, place: number): number =>
  text.slice(0, place).split('\n').length - 1;
