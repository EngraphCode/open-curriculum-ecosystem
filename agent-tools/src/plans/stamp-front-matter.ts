/**
 * Where the fields of the front matter of a page stand in its text, for the stamp to write there.
 *
 * @packageDocumentation
 */

import { isMap, isScalar, parseDocument, visit, type Node, type Pair, type YAMLMap } from 'yaml';

import { TO_BE_GIVEN, type Edit } from './stamp-edit.js';

/** The front matter of a file as YAML reads it, and where in the file it starts. */
export interface Head {
  readonly fields: YAMLMap;
  readonly start: number;
  readonly yaml: string;
}

const OPENING = /^---[^\S\r\n]*(?:\r\n?|\n)/u;
const CLOSING = /(?:^|\r\n?|\n)---[^\S\r\n]*(?=[\r\n]|$)/u;

/** Read the front matter, or nothing where there is none that can be stamped. */
export function headOf(text: string): Head | undefined {
  const [opening] = OPENING.exec(text) ?? [];
  if (opening === undefined) {
    return undefined;
  }
  const rest = text.slice(opening.length);
  const end = CLOSING.exec(rest)?.index;
  if (end === undefined) {
    return undefined;
  }
  const yaml = rest.slice(0, end);
  const { contents, errors } = parseDocument(yaml, { uniqueKeys: false });
  return errors.length === 0 && isMap(contents)
    ? { fields: contents, start: opening.length, yaml }
    : undefined;
}

const isKey = ({ key }: Pair, name: string): boolean => isScalar(key) && key.value === name;

export const pairOf = (fields: YAMLMap, name: string): Pair | undefined =>
  fields.items.find((pair) => isKey(pair, name));

export const textOf = (pair: Pair | undefined): string =>
  isScalar(pair?.value) && typeof pair.value.value === 'string' ? pair.value.value : '';

/** Where the value of a field stands in the file, an empty one too. Quotes around it are no part of it. */
export function placeOf(pair: Pair | undefined, { start }: Head): Omit<Edit, 'text'> | undefined {
  const value = isScalar(pair?.value) ? pair.value : undefined;
  if (!value?.range) {
    return undefined;
  }
  const quote = value.type === 'QUOTE_DOUBLE' || value.type === 'QUOTE_SINGLE' ? 1 : 0;
  return { from: start + value.range[0] + quote, to: start + value.range[1] - quote };
}

/** A value in the front matter, and where it stands in the file. */
interface Placed {
  readonly value: string;
  readonly place: Omit<Edit, 'text'>;
}

/** Every field of a name under a node, however deep it stands. */
export function fieldsUnder(node: Node, name: string, head: Head): readonly Placed[] {
  const found: Placed[] = [];
  visit(node, {
    Pair: (_key, pair) => {
      const place = isKey(pair, name) ? placeOf(pair, head) : undefined;
      if (place !== undefined) {
        found.push({ value: textOf(pair), place });
      }
    },
  });
  return found;
}

/** Where each field of a name under a node asks for a value to be given. */
export const toBeGiven = (node: Node, name: string, head: Head): readonly Omit<Edit, 'text'>[] =>
  fieldsUnder(node, name, head)
    .filter(({ value }) => value === TO_BE_GIVEN)
    .map(({ place }) => place);
