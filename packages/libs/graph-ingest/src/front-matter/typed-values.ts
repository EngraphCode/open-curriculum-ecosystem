/**
 * Every single value that a file's front matter gives, with the line that it stands on.
 *
 * @packageDocumentation
 */

import type { FrontMatterMap, FrontMatterNode, TypedValue } from './types.js';

/** Give the values of the fields at any depth, each by itself or in a list, in the order of the file. */
export function typedValues({ fields }: FrontMatterMap): readonly TypedValue[] {
  return fields.flatMap(({ key, value }) => valuesUnder(key, value));
}

function valuesUnder(key: string, node: FrontMatterNode): readonly TypedValue[] {
  if (node.kind === 'scalar') {
    return [{ key, value: String(node.value), line: node.line }];
  }
  return node.kind === 'list'
    ? node.items.flatMap((item) => valuesUnder(key, item))
    : typedValues(node);
}
