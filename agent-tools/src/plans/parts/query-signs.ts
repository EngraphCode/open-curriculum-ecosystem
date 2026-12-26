/**
 * The cuts that change what a query compares: the sign, and the number.
 *
 * @packageDocumentation
 */

import type { Cut } from './query-cut.js';
import { isMark, saysOf, type Reading } from './query-pieces.js';

const COMPARES: ReadonlySet<string> = new Set(['=', '<', '>']);

/** What each sign is read as: the one that differs from it only where both sides are equal, or its contrary. */
const NEIGHBOURS: ReadonlyMap<string, string> = new Map([
  ['<', '<='],
  ['<=', '<'],
  ['>', '>='],
  ['>=', '>'],
  ['=', '!='],
  ['!=', '='],
]);

/** Whether a number stands beside a sign that compares it. */
function isCompared({ pieces }: Reading, at: number): boolean {
  const beside = [pieces[at - 1], pieces[at + 1]];
  return (
    pieces[at]?.kind === 'word' &&
    /^-?\.?\d/u.test(pieces[at].text) &&
    beside.some((one) => one?.kind === 'mark' && COMPARES.has(one.text))
  );
}

/** The innermost brackets round a piece, with what stands between them, on one line. */
function around(reading: Reading, at: number): string {
  const [from, to] = [...reading.closes]
    .filter(([opens, end]) => opens < at && at < end)
    .reduce((inner, one) => (one[0] > inner[0] ? one : inner), [-1, -1]);
  return saysOf(reading, reading.pieces[from]?.start ?? 0, reading.pieces[to]?.end ?? 0);
}

/** Each number that something is compared with, once one higher and once one lower. */
export function numberCuts(reading: Reading): readonly Cut[] {
  return reading.pieces.flatMap(({ text, start, end }, at) => {
    if (!isCompared(reading, at)) {
      return [];
    }
    const cut = { kind: 'number', from: start, start, end };
    const place = `in ${around(reading, at)}`;
    if (!/^-?\d+$/u.test(text)) {
      const notTried = 'It is no whole number, so it has no number one higher or one lower.';
      return [{ ...cut, says: `${text} ${place}`, put: text, notTried }];
    }
    return [1, -1].map((step) => {
      const put = String(Number(text) + step);
      return { ...cut, says: `${text} read as ${put} ${place}`, put };
    });
  });
}

/** Whether this piece and the next are one sign, such as `<=`. */
function isTwoMarks({ pieces }: Reading, at: number): boolean {
  const [piece, next] = [pieces[at], pieces[at + 1]];
  return (
    ['!', '<', '>'].some((mark) => isMark(piece, mark)) &&
    isMark(next, '=') &&
    next?.start === piece?.end
  );
}

/** The sign that starts here, or nothing for the second mark of one. */
function signAt(reading: Reading, at: number): string {
  const piece = reading.pieces[at];
  if (piece?.kind !== 'mark' || isTwoMarks(reading, at - 1)) {
    return '';
  }
  return isTwoMarks(reading, at) ? `${piece.text}=` : piece.text;
}

/** Each sign that compares, read as its neighbour. */
export function signCuts(reading: Reading): readonly Cut[] {
  return reading.pieces.flatMap(({ start }, at) => {
    const sign = signAt(reading, at);
    const put = NEIGHBOURS.get(sign);
    const says = `${sign} read as ${String(put)} in ${around(reading, at)}`;
    return put === undefined
      ? []
      : [{ kind: 'sign', says, from: start, start, end: start + sign.length, put }];
  });
}
