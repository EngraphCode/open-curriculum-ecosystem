/**
 * A cut in the text of a query, and the cuts of what stands side by side in it.
 *
 * @packageDocumentation
 */

import { saysOf, type Reading } from './query-pieces.js';

/** A stretch of the text, and what stands there instead. */
export interface Cut {
  /** Where the part itself starts, which is after the sign that is cut with it. */
  readonly from: number;
  readonly kind: string;
  readonly says: string;
  readonly start: number;
  readonly end: number;
  readonly put: string;
  /** Why it cannot be cut, where it cannot. */
  readonly notTried?: string;
}

/** Where a group between brackets is split at its own level, as pairs of the first piece and the one after the last. */
export function split(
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

/** Each side of what is split, such as by `||`, with what joins it to the rest. One alone is no side. */
export function sideCuts(
  reading: Reading,
  sides: readonly (readonly [number, number])[],
  kind: string,
): readonly Cut[] {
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
          kind,
          says: saysOf(reading, start, end),
          from: start,
          start: before?.end ?? start,
          end: before === undefined ? second.start : end,
          put: '',
        };
      });
}
