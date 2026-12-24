/**
 * Where the parts of a YAML text are, so that one can be changed with every
 * other character left as it was.
 *
 * @packageDocumentation
 */

import { isMap, isNode, isPair, isScalar, isSeq, type YAMLMap, type YAMLSeq } from 'yaml';

/** A stretch of a text: its first character, and the one after its last. */
export interface Span {
  readonly start: number;
  readonly end: number;
}

/** A map or a list, and the place in it that a key or a position names. */
export interface Spot {
  readonly holder: YAMLMap<unknown, unknown> | YAMLSeq<unknown>;
  /** The place among the holder's items, or -1 when the key or position is not there. */
  readonly index: number;
}

function indexIn(holder: Spot['holder'], key: string): number {
  return isMap(holder)
    ? holder.items.findIndex((pair) => isScalar(pair.key) && String(pair.key.value) === key)
    : holder.items.findIndex((_, index) => String(index) === key);
}

/** The value at a spot, or nothing when the spot is not there. */
export function valueAt({ holder, index }: Spot): unknown {
  const item: unknown = holder.items[index];
  return isPair(item) ? item.value : item;
}

/** Follow keys and positions to a spot, or give nothing where one before the last is not there. */
export function findSpot(root: unknown, [key = '', ...rest]: readonly string[]): Spot | undefined {
  if (!isMap(root) && !isSeq(root)) {
    return undefined;
  }
  const spot = { holder: root, index: indexIn(root, key) };
  return rest.length === 0 ? spot : findSpot(valueAt(spot), rest);
}

/** Where a value, or a key with its value, is in the text, without the white space after it. */
export function spanOf(item: unknown, yaml: string): Span | undefined {
  if (isPair(item)) {
    const key = spanOf(item.key, yaml);
    const value = spanOf(item.value, yaml);
    return key === undefined ? undefined : { start: key.start, end: (value ?? key).end };
  }
  if (!isNode(item) || !item.range) {
    return undefined;
  }
  const [start, end] = item.range;
  return { start, end: Math.max(start, yaml.slice(0, end).trimEnd().length) };
}
