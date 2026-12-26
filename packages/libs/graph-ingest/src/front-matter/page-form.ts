/**
 * The one form of a page's title, of what stands above its first section, and of each section.
 *
 * It is made from what the Markdown parser gives: the kind of each block and how they nest, the
 * text, the addresses, the language of a block of code, the number of an item. So two pages that
 * a reader sees differently have two forms, and a page that is only typed in another way has one.
 *
 * @packageDocumentation
 */

import type { Token } from 'markdown-it';

import { COMMENT_MARK, readHtml } from './html-pieces.js';

interface SectionForm {
  readonly heading: string;
  /** With the heading itself in it. */
  readonly form: string;
}

/** Each is text to compare and not to read, and empty where the page shows nothing there. */
export interface PageForms {
  readonly title: string;
  /** What stands above the first section, without the title. */
  readonly summary: string;
  /** In the order of the page. */
  readonly sections: readonly SectionForm[];
}

/** What is said of one token, and how it nests: 1 opens, -1 closes, and 0 does neither. */
interface Piece {
  readonly said: readonly unknown[];
  readonly nesting: number;
}

const TEXT: ReadonlySet<string> = new Set(['text', 'text_special']);
const PARAGRAPH = { type: 'paragraph', tag: 'p' };
const LIST_ENDS = /^(?:bullet|ordered)_list_(?:open|close)$/u;

const alone = (...said: readonly unknown[]): Piece => ({ said, nesting: 0 });

/**
 * Give the forms of a page.
 *
 * @param tokens - all that the parser gives of the page
 * @param names - the words of each heading of the second level, in the order of the page
 * @param hasTitle - whether the first heading is the title
 */
export function pageForms(
  tokens: readonly Token[],
  names: readonly string[],
  hasTitle: boolean,
): PageForms {
  const title: Piece[] = [];
  const summary: Piece[] = [];
  const sections: Piece[][] = [];
  /** The lists and the quotations that are open. */
  const around: Piece[] = [];
  let isTitle = hasTitle;
  let isInTitle = false;
  for (const piece of joinLists(piecesOf(tokens))) {
    const [kind, tag] = piece.said;
    if (kind === 'heading_open') {
      isInTitle = isTitle;
      isTitle = false;
      if (tag === 'h2') {
        sections.push([...around]);
      }
    }
    (isInTitle ? title : (sections.at(-1) ?? summary)).push(piece);
    isInTitle &&= kind !== 'heading_close';
    nest(piece, around);
  }
  return {
    title: formOf(title),
    summary: formOf(summary),
    sections: sections.map((pieces, index) => ({
      heading: names[index] ?? '',
      form: formOf(pieces),
    })),
  };
}

/** Keep what is open, after a piece that may open something or close the last of it. */
function nest(piece: Piece, around: Piece[]): void {
  if (piece.nesting === 1) {
    around.push(piece);
  } else if (piece.nesting === -1) {
    around.pop();
  }
}

const formOf = (pieces: readonly Piece[]): string =>
  pieces.length === 0 ? '' : JSON.stringify(pieces.map(({ said }) => said));

/** Give the pieces of every block, each item of a numbered list with the number that a reader sees. */
function piecesOf(tokens: readonly Token[]): readonly Piece[] {
  /** The number of the next item of each open list, or nothing where it has none. */
  const numbers: (number | undefined)[] = [];
  return tokens.flatMap((token): readonly Piece[] => {
    if (LIST_ENDS.test(token.type)) {
      if (token.nesting === 1) {
        numbers.push(token.type.startsWith('ordered') ? startOf(token) : undefined);
      } else {
        numbers.pop();
      }
      return [{ said: [token.type], nesting: token.nesting }];
    }
    if (token.type === 'list_item_open') {
      const number = numbers.pop();
      numbers.push(number === undefined ? undefined : number + 1);
      return [{ said: number === undefined ? ['item'] : ['item', number], nesting: 1 }];
    }
    return blockOf(token);
  });
}

const startOf = (list: Token): number => Number(list.attrGet('start') ?? 1);

function blockOf(token: Token): readonly Piece[] {
  const { type, content, info } = token;
  if (type === 'inline') {
    return inlineOf(token.children ?? []);
  }
  if (type === 'fence' || type === 'code_block') {
    return [alone('block of code', info.trim(), content)];
  }
  return type === 'html_block' ? blockOfHtml(content) : [tagOf(token)];
}

/** The text that follows a comment on its line is HTML to Markdown, and a paragraph to a reader. */
function blockOfHtml(content: string): readonly Piece[] {
  const shown = inlineOf(readHtml(content));
  const end = (side: string, nesting: number): Piece => ({
    said: [`${PARAGRAPH.type}_${side}`, PARAGRAPH.tag, []],
    nesting,
  });
  return shown.length === 0 ? [] : [end('open', 1), ...shown, end('close', -1)];
}

/** The signs that were typed, such as `*` or `-`, are left out, since a reader does not see them. */
const tagOf = ({ type, tag, attrs, nesting }: Token): Piece => ({
  said: [type, tag, attrs ?? []],
  nesting,
});

/** Give the pieces of a line of text, in which any white space, the end of a line too, is one space. */
function inlineOf(tokens: readonly Token[]): readonly Piece[] {
  const pieces: Piece[] = [];
  let text = '';
  const endText = (): void => {
    const said = pieces.length === 0 ? text.trimStart() : text;
    if (said !== '') {
      pieces.push(alone('text', said));
    }
    text = '';
  };
  for (const token of tokens) {
    if (TEXT.has(token.type) || token.type === 'softbreak') {
      const more = token.type === 'softbreak' ? ' ' : token.content;
      text = `${text}${more}`.replaceAll(/\s+/gu, ' ');
    } else if (!isComment(token)) {
      endText();
      pieces.push(inLineOf(token));
    }
  }
  text = text.trimEnd();
  endText();
  return pieces;
}

const isComment = ({ type, content }: Token): boolean =>
  type === 'html_inline' && content.startsWith(COMMENT_MARK);

function inLineOf(token: Token): Piece {
  const { type, attrs, children, content } = token;
  if (type === 'code_inline' || type === 'html_inline') {
    return alone(type, content);
  }
  return type === 'image'
    ? alone(type, attrs ?? [], formOf(inlineOf(children ?? [])))
    : tagOf(token);
}

/** Make one list of two of a kind with nothing between them, since a comment there parts them. */
function joinLists(pieces: readonly Piece[]): readonly Piece[] {
  const joined: Piece[] = [];
  for (const piece of pieces) {
    const [kind] = piece.said;
    const [before] = joined.at(-1)?.said ?? [];
    if (
      (kind === 'bullet_list_open' && before === 'bullet_list_close') ||
      (kind === 'ordered_list_open' && before === 'ordered_list_close')
    ) {
      joined.pop();
    } else {
      joined.push(piece);
    }
  }
  return joined;
}
