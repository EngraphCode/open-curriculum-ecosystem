/**
 * The parts of a rule that is a query, taken out by the brackets of the query.
 *
 * @remarks This is no parser of SPARQL. The query is read as words, signs, texts and comments by
 * the reader that `graph-validate` has for it, and a part is a whole group between brackets, a whole
 * side of `||` or `&&`, one member of a list, one sign that compares, or one number. Whether what is left is a query is for the engine to say.
 *
 * @packageDocumentation
 */

import type { RuleQuery } from '@oaknational/graph-validate';

import type { NotMade, Part } from './part.js';
import { sideCuts, split, type Cut } from './query-cut.js';
import { listCuts } from './query-lists.js';
import { closerOf, isMark, isTwice, isWord, read, saysOf, type Reading } from './query-pieces.js';
import { numberCuts, signCuts } from './query-signs.js';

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
      return [either, ...both].flatMap((sides) => sideCuts(reading, sides, 'side of a condition'));
    });
}

/** The line and the column of a place in a text, from 1. */
function placeIn(text: string, start: number): string {
  const lines = text.slice(0, start).split('\n');
  return `${String(lines.length)}:${String((lines.at(-1)?.length ?? 0) + 1)}`;
}

/** Every part of a rule that is a query, in the order of its text. */
export function partsOfQuery({ rule, text }: RuleQuery): readonly (Part | NotMade)[] {
  const reading = read(text);
  return [
    ...groupCuts(reading),
    ...conditionCuts(reading),
    ...listCuts(reading),
    ...signCuts(reading),
    ...numberCuts(reading),
  ]
    .toSorted((a, b) => a.start - b.start)
    .map(({ kind, says, from, start, end, put, notTried }) => {
      const seen = { kind, says, at: placeIn(text, from) };
      const without = `${text.slice(0, start)}${put}${text.slice(end)}`;
      return notTried === undefined
        ? { ...seen, without: { shapes: [], ruleQueries: [{ rule, text: without }] } }
        : { ...seen, notTried };
    });
}
