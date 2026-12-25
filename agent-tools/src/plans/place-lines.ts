/**
 * The lines of a plan's file on which a field has a value, however the value is typed there.
 *
 * @packageDocumentation
 */

import { isMap, isScalar, isSeq, LineCounter, parseDocument, type Scalar } from 'yaml';

/** The front matter, between its two marks. */
const FRONT_MATTER = /^\uFEFF?---[^\S\n]*\n([\s\S]*?)\n---[^\S\n]*(?:\n|$)/u;
/** The line of the first mark, which the front matter itself does not hold. */
const OPENING = 1;

/** Every value of a field of this name, at any depth, by itself or in a list. */
function valuesUnder(word: string, held: unknown): readonly Scalar[] {
  if (isSeq(held)) {
    return held.items.flatMap((item) => valuesUnder(word, item));
  }
  if (!isMap(held)) {
    return [];
  }
  return held.items.flatMap(({ key, value }) => {
    const own = isSeq(value) ? value.items : [value];
    const isWanted = isScalar(key) && key.value === word;
    return [...(isWanted ? own.filter((one) => isScalar(one)) : []), ...valuesUnder(word, value)];
  });
}

/** Give each line of a file, counted from 1, on which the field has this value. */
export function linesOf(text: string, word: string, value: string): readonly number[] {
  const typed = FRONT_MATTER.exec(text)?.[1] ?? '';
  const lineCounter = new LineCounter();
  const { contents } = parseDocument(typed, { lineCounter });
  const lines = valuesUnder(word, contents)
    .filter((scalar) => String(scalar.value) === value)
    .map(({ range }) => lineCounter.linePos(range?.[0] ?? 0).line + OPENING);
  return [...new Set(lines)];
}
