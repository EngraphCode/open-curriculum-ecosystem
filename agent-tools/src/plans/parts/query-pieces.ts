/**
 * A query as its pieces and its brackets, for the parts that are taken out of it.
 *
 * @packageDocumentation
 */

import { readQuery, type QueryPart } from '@oaknational/graph-validate';

/** A piece of the query that is no comment and no white space, with where it stands. */
interface Piece {
  readonly text: string;
  readonly kind: QueryPart['kind'];
  readonly start: number;
  readonly end: number;
}

/** The pieces of a query, and for each opening bracket the index of the one that closes it. */
export interface Reading {
  readonly text: string;
  readonly pieces: readonly Piece[];
  readonly closes: ReadonlyMap<number, number>;
}

const OPENS: ReadonlyMap<string, string> = new Map([
  ['(', ')'],
  ['{', '}'],
]);

/** A comment or white space, and not a text in quotes, which the reader calls an aside too. */
const isBlank = ({ kind, text }: QueryPart): boolean => kind === 'aside' && !/^["']/u.test(text);

export const isWord = (piece: Piece | undefined, word: string): boolean =>
  piece?.kind === 'word' && piece.text.toUpperCase() === word;

export const isMark = (piece: Piece | undefined, mark: string): boolean =>
  piece?.kind === 'mark' && piece.text === mark;

function piecesOf(text: string): readonly Piece[] {
  const pieces: Piece[] = [];
  let start = 0;
  for (const part of readQuery(text)) {
    const end = start + part.text.length;
    if (!isBlank(part)) {
      pieces.push({ ...part, start, end });
    }
    start = end;
  }
  return pieces;
}

/** The bracket that closes the one that this piece is, where it is one. */
export const closerOf = (piece: Piece | undefined): string | undefined =>
  piece?.kind === 'mark' ? OPENS.get(piece.text) : undefined;

export function read(text: string): Reading {
  const pieces = piecesOf(text);
  const closes = new Map<number, number>();
  const open: { readonly at: number; readonly by: string }[] = [];
  for (const [at, piece] of pieces.entries()) {
    const by = closerOf(piece);
    const last = open.at(-1);
    if (by !== undefined) {
      open.push({ at, by });
    } else if (last !== undefined && isMark(piece, last.by)) {
      closes.set(last.at, at);
      open.pop();
    }
  }
  return { text, pieces, closes };
}

/** Whether a sign written with one mark twice, such as `||`, stands here. */
export const isTwice = ({ pieces }: Reading, at: number, mark: string): boolean =>
  isMark(pieces[at], mark) &&
  isMark(pieces[at + 1], mark) &&
  pieces[at]?.end === pieces[at + 1]?.start;

/** What stands between two pieces, on one line. */
export const saysOf = ({ text }: Reading, start: number, end: number): string =>
  text.slice(start, end).replaceAll(/\s+/gu, ' ');
