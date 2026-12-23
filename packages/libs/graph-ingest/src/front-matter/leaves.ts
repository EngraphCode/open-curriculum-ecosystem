/**
 * The front matter taken apart into its single values, each with the path of
 * fields that leads to it.
 *
 * The JSON-LD processor stops at its first fault, and names no key for some.
 * To say which field is at fault, each value is tried on its own. That holds
 * for a context whose terms depend on the fields above a value. One whose terms
 * depend on the `type` beside it could have a fault laid on the wrong field.
 *
 * @packageDocumentation
 */

import type { FrontMatterMap, FrontMatterNode } from './types.js';

export interface FrontMatterLeaf {
  /** The key and the line of the field that holds the value. */
  readonly key: string;
  readonly line: number;
  readonly value: FrontMatterNode;
  /** The front matter with this one value in it, and nothing beside its path. */
  readonly alone: FrontMatterMap;
}

/** Give each scalar, each empty list and each empty map of the front matter. */
export function leavesOf(frontMatter: FrontMatterMap): readonly FrontMatterLeaf[] {
  return frontMatter.fields.flatMap((field) =>
    leavesUnder(field.value, (value) => ({
      key: field.key,
      line: field.line,
      value,
      alone: { kind: 'map', fields: [{ ...field, value }] },
    })),
  );
}

function leavesUnder(
  node: FrontMatterNode,
  wrap: (node: FrontMatterNode) => FrontMatterLeaf,
): readonly FrontMatterLeaf[] {
  if (node.kind === 'list' && node.items.length > 0) {
    return node.items.flatMap((item) =>
      leavesUnder(item, (inner) => wrap({ kind: 'list', items: [inner] })),
    );
  }
  if (node.kind === 'map' && node.fields.length > 0) {
    return leavesOf(node).map((leaf) => ({ ...leaf, alone: wrap(leaf.alone).alone }));
  }
  return [wrap(node)];
}
