/**
 * The cuts of what a query lists: the branches of a `UNION`, the members of an `IN` and the rows of
 * `VALUES`.
 *
 * @remarks Every member is tried, however long the list is: its form does not say whether a member
 * is a part of the rule or only a datum.
 *
 * @packageDocumentation
 */

import { sideCuts, split, type Cut } from './query-cut.js';
import { isMark, isWord, saysOf, type Reading } from './query-pieces.js';

type Span = readonly [number, number];

/** What an engine reads between `VALUES` and its rows is a variable, or some between brackets. */
function rowsOf(reading: Reading, at: number): Span | undefined {
  const { pieces, closes } = reading;
  const opens = (closes.get(at + 1) ?? at + 1) + 1;
  const end = closes.get(opens);
  return isMark(pieces[opens], '{') && end !== undefined ? [opens + 1, end] : undefined;
}

/** The members of a list, where a list of one member has that one. */
function memberCuts(reading: Reading, members: readonly Span[], kind: string): readonly Cut[] {
  const [only, second] = members;
  if (only === undefined || second !== undefined) {
    return sideCuts(reading, members, kind);
  }
  const start = reading.pieces[only[0]]?.start;
  const end = reading.pieces[only[1] - 1]?.end;
  return start === undefined || end === undefined || end <= start
    ? []
    : [{ kind, says: saysOf(reading, start, end), from: start, start, end, put: '' }];
}

/** The branches of the `UNION` whose first branch opens here, if one does. */
function unionCuts(reading: Reading, at: number): readonly Cut[] {
  const { pieces, closes } = reading;
  if (!isMark(pieces[at], '{') || isWord(pieces[at - 1], 'UNION')) {
    return [];
  }
  const branches: Span[] = [];
  let opens = at;
  let closed = closes.get(opens);
  while (closed !== undefined) {
    branches.push([opens, closed + 1]);
    opens = closed + 2;
    closed = isWord(pieces[closed + 1], 'UNION') ? closes.get(opens) : undefined;
  }
  return sideCuts(reading, branches, 'branch of a union');
}

function inCuts(reading: Reading, at: number): readonly Cut[] {
  const { pieces, closes } = reading;
  const end = closes.get(at + 1);
  if (!isWord(pieces[at], 'IN') || !isMark(pieces[at + 1], '(') || end === undefined) {
    return [];
  }
  const members = split(reading, [at + 2, end], 1, (one) => isMark(pieces[one], ','));
  return memberCuts(reading, members, 'member of IN');
}

const TERMS: ReadonlySet<string> = new Set(['aside', 'word', 'address']);

/** How many pieces stand after a text for its type, as `^^` and a name, or for its language, as `@en`. */
function tailAfter({ pieces }: Reading, at: number): number {
  const next = pieces[at + 1];
  if (isMark(next, '^')) {
    return 3;
  }
  return next?.kind === 'mark' && next.text.startsWith('@') ? 1 : 0;
}

/** Where the row that starts here ends, or nothing where its form is none that is known here. */
function endOfRow(reading: Reading, at: number): number | undefined {
  const piece = reading.pieces[at];
  if (isMark(piece, '(')) {
    return (reading.closes.get(at) ?? at) + 1;
  }
  return piece !== undefined && TERMS.has(piece.kind) ? at + 1 + tailAfter(reading, at) : undefined;
}

/** Each row between the brackets of `VALUES`, or nothing where they cannot be told apart. */
function readRows(reading: Reading, [from, to]: Span): readonly Span[] | undefined {
  const rows: Span[] = [];
  let first = from;
  while (first < to) {
    const end = endOfRow(reading, first);
    if (end === undefined || end > to) {
      return undefined;
    }
    rows.push([first, end]);
    first = end;
  }
  return rows;
}

function rowCuts(reading: Reading, at: number): readonly Cut[] {
  const span = isWord(reading.pieces[at], 'VALUES') ? rowsOf(reading, at) : undefined;
  if (span === undefined) {
    return [];
  }
  const kind = 'row of VALUES';
  const rows = readRows(reading, span);
  const notTried = 'The rows cannot be told apart: one is no address, text, number or brackets.';
  return rows === undefined
    ? memberCuts(reading, [span], kind).map((cut) => ({ ...cut, notTried }))
    : memberCuts(reading, rows, kind);
}

/** Every branch, member and row of a query. */
export function listCuts(reading: Reading): readonly Cut[] {
  return [...reading.pieces.keys()].flatMap((at) => [
    ...unionCuts(reading, at),
    ...inCuts(reading, at),
    ...rowCuts(reading, at),
  ]);
}
