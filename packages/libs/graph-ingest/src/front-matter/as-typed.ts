/**
 * Every single value that a file of another time has in its front matter, as it was typed.
 *
 * What today's form cannot hold is left out of what such a file says. Its values are still here, so
 * that what is known of them, such as a time without its zone, is not lost with the field.
 *
 * @packageDocumentation
 */

import { isMap, isScalar, isSeq } from 'yaml';

import { readRoot } from './read-root.js';
import { MARK, splitFile } from './split-file.js';
import type { TypedValue } from './types.js';

/** Give the values of the front matter, and of a second one where the page opens with it. */
export function valuesAsTyped(text: string): readonly TypedValue[] {
  const { lines, end } = splitFile(text);
  const next = lines.findIndex((line, index) => index > end && line.trim() !== '');
  const values = valuesBetween(lines, 0, end);
  if (lines[next]?.trimEnd() !== MARK) {
    return values;
  }
  const close = lines.findIndex((line, index) => index > next && line.trimEnd() === MARK);
  return [...values, ...valuesBetween(lines, next, close === -1 ? lines.length : close)];
}

/** Read the lines between two marks, which say nothing where they are no fields. */
function valuesBetween(lines: readonly string[], open: number, close: number): TypedValue[] {
  const read = readRoot(lines.slice(open + 1, close).join('\n'));
  return read.ok
    ? valuesUnder(read.value.root, [], (offset) => read.value.lineOf(offset) + open)
    : [];
}

function valuesUnder(
  node: unknown,
  keys: readonly string[],
  lineOf: (offset: number) => number,
): TypedValue[] {
  if (isMap(node)) {
    return node.items.flatMap(({ key, value }) =>
      valuesUnder(value, [...keys, isScalar(key) ? String(key.value) : ''], lineOf),
    );
  }
  if (isSeq(node)) {
    return node.items.flatMap((item) => valuesUnder(item, keys, lineOf));
  }
  if (!isScalar(node) || !node.range || !node.source) {
    return [];
  }
  const [key = '', under] = [keys.at(-1), keys.slice(0, -1)];
  return [{ key, under, value: node.source, line: lineOf(node.range[0]) }];
}
