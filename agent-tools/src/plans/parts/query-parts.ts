/**
 * The parts of a rule that is a query, taken out by the brackets of the query.
 *
 * @remarks This is no parser of SPARQL. The query is read as words, signs, texts and comments by
 * the reader that `graph-validate` has for it, and a part is a whole group between brackets, a whole
 * side of `||` or `&&`, or one number. Whether what is left is a query is for the engine to say.
 *
 * @packageDocumentation
 */

import type { RuleQuery } from '@oaknational/graph-validate';

import type { Part } from './part.js';
import { closerOf, isMark, isTwice, isWord, read, saysOf, type Reading } from './query-pieces.js';

/** A stretch of the text, and what stands there instead. */
interface Cut {
  /** Where the part itself starts, which is after the sign that is cut with it. */
  readonly from: number;
  readonly kind: string;
  readonly says: string;
  readonly start: number;
  readonly end: number;
  readonly put: string;
}

const COMPARES: ReadonlySet<string> = new Set(['=', '<', '>']);

/** Where a group ends, with the full stop after it where none may stay: after another, or first in a group. */
function endOfGroup({ pieces }: Reading, at: number, last: number): number | undefined {
  const next = pieces[last + 1];
  const before = pieces[at - 1];
  const isLoose = isMark(next, '.') && (isMark(before, '.') || isMark(before, '{'));
  return isLoose ? next?.end : pieces[last]?.end;
}

/** The group that a word opens, such as that of a `FILTER`. */
function groupCut(reading: Reading, at: number, kind: string): readonly Cut[] {
  const { pieces, closes } = reading;
  // The first bracket after the word opens its group: no other can stand between.
  const opens = pieces.findIndex((piece, index) => index > at && closerOf(piece) !== undefined);
  const last = closes.get(opens) ?? at;
  const [first, final] = [pieces[at], pieces[last]];
  if (first === undefined || final === undefined) {
    return [];
  }
  const { start } = first;
  const isNot = pieces.slice(at + 1, opens).some((one) => isWord(one, 'NOT'));
  return [
    {
      kind: isNot ? `${kind} not exists` : kind,
      says: saysOf(reading, start, final.end),
      from: start,
      start,
      end: endOfGroup(reading, at, last) ?? final.end,
      put: '',
    },
  ];
}

/** Each `FILTER` and each `OPTIONAL`, with the group that it holds. */
function groupCuts(reading: Reading): readonly Cut[] {
  return reading.pieces.flatMap((piece, at) =>
    ['filter', 'optional']
      .filter((kind) => isWord(piece, kind.toUpperCase()))
      .flatMap((kind) => groupCut(reading, at, kind)),
  );
}

/** Where a group between brackets is split at its own level, as pairs of the first piece and the one after the last. */
function split(
  reading: Reading,
  [from, to]: readonly [number, number],
  width: number,
  isSplit: (at: number) => boolean,
): readonly (readonly [number, number])[] {
  const sides: (readonly [number, number])[] = [];
  let first = from;
  let at = from;
  while (at < to) {
    if (isSplit(at)) {
      sides.push([first, at]);
      at += width;
      first = at;
    } else {
      at = (reading.closes.get(at) ?? at) + 1;
    }
  }
  return [...sides, [first, to]];
}

/** The sides of `||` or of `&&`, each with the sign that joins it to the rest. */
function sideCuts(reading: Reading, sides: readonly (readonly [number, number])[]): readonly Cut[] {
  const { pieces } = reading;
  const places = sides.flatMap(([from, to]) => {
    const start = pieces[from]?.start;
    const end = pieces[to - 1]?.end;
    return start === undefined || end === undefined ? [] : [{ start, end }];
  });
  const [, second] = places;
  return second === undefined
    ? []
    : places.map(({ start, end }, index) => {
        const before = places[index - 1];
        return {
          kind: 'side of a condition',
          says: saysOf(reading, start, end),
          from: start,
          start: before?.end ?? start,
          end: before === undefined ? second.start : end,
          put: '',
        };
      });
}

/** Every side of every `||` and `&&`, in a filter or in what a `BIND` works out. */
function conditionCuts(reading: Reading): readonly Cut[] {
  const { pieces, closes } = reading;
  return [...closes]
    .filter(([opens]) => isMark(pieces[opens], '('))
    .toSorted(([a], [b]) => a - b)
    .flatMap(([opens, end]) =>
      // `BIND(a || b AS ?c)` ends its condition at the `AS`, and an argument ends at a comma.
      split(
        reading,
        [opens + 1, end],
        1,
        (at) => isMark(pieces[at], ',') || isWord(pieces[at], 'AS'),
      ),
    )
    .flatMap((argument) => {
      const either = split(reading, argument, 2, (at) => isTwice(reading, at, '|'));
      const both = either.map((side) => split(reading, side, 2, (at) => isTwice(reading, at, '&')));
      return [either, ...both].flatMap((sides) => sideCuts(reading, sides));
    });
}

/** Whether a number stands beside a sign that compares it. */
function isCompared({ pieces }: Reading, at: number): boolean {
  const beside = [pieces[at - 1], pieces[at + 1]];
  return (
    pieces[at]?.kind === 'word' &&
    /^-?\d+$/u.test(pieces[at].text) &&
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
function numberCuts(reading: Reading): readonly Cut[] {
  return reading.pieces.flatMap(({ text, start, end }, at) =>
    (isCompared(reading, at) ? [1, -1] : []).map((step) => {
      const put = String(Number(text) + step);
      return {
        kind: 'number',
        says: `${text} read as ${put} in ${around(reading, at)}`,
        from: start,
        start,
        end,
        put,
      };
    }),
  );
}

/** The line and the column of a place in a text, from 1. */
function placeIn(text: string, start: number): string {
  const lines = text.slice(0, start).split('\n');
  return `${String(lines.length)}:${String((lines.at(-1)?.length ?? 0) + 1)}`;
}

/** Every part of a rule that is a query, in the order of its text. */
export function partsOfQuery({ rule, text }: RuleQuery): readonly Part[] {
  const reading = read(text);
  return [...groupCuts(reading), ...conditionCuts(reading), ...numberCuts(reading)]
    .toSorted((a, b) => a.start - b.start)
    .map(({ kind, says, from, start, end, put }) => ({
      kind,
      says,
      at: placeIn(text, from),
      without: {
        shapes: [],
        ruleQueries: [{ rule, text: `${text.slice(0, start)}${put}${text.slice(end)}` }],
      },
    }));
}
