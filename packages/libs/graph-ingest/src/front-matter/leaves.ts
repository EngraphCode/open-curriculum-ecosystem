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
  /** The key of the field that holds the value. */
  readonly key: string;
  /** The line of the value, or of the field where the value is an empty map. */
  readonly line: number;
  /** The value of the field, with this one value in it. */
  readonly value: FrontMatterNode;
  /** The one value: a scalar, an empty list or an empty map. */
  readonly single: FrontMatterNode;
  /** The front matter with this one value in it, and nothing beside its path. */
  readonly alone: FrontMatterMap;
}

/** Give each scalar, each empty list and each empty map of the front matter. */
export function leavesOf(frontMatter: FrontMatterMap): readonly FrontMatterLeaf[] {
  return frontMatter.fields.flatMap((field) =>
    leavesUnder(field.value, (value, single) => ({
      key: field.key,
      line: single.kind === 'map' ? field.line : single.line,
      value,
      single,
      alone: { kind: 'map', fields: [{ ...field, value }] },
    })),
  );
}

function leavesUnder(
  node: FrontMatterNode,
  wrap: (value: FrontMatterNode, single: FrontMatterNode) => FrontMatterLeaf,
): readonly FrontMatterLeaf[] {
  if (node.kind === 'list' && node.items.length > 0) {
    return node.items.flatMap((item) =>
      leavesUnder(item, (inner, single) => wrap({ ...node, items: [inner] }, single)),
    );
  }
  if (node.kind === 'map' && node.fields.length > 0) {
    return leavesOf(node).map((leaf) => ({ ...leaf, alone: wrap(leaf.alone, leaf.single).alone }));
  }
  return [wrap(node, node)];
}

/** The keys on the path to the one value of a leaf, the outermost first. */
export function keysOf(node: FrontMatterNode): readonly string[] {
  if (node.kind === 'scalar') {
    return [];
  }
  return node.kind === 'list'
    ? node.items.flatMap(keysOf)
    : node.fields.flatMap(({ key, value }) => [key, ...keysOf(value)]);
}

/** The line of a key on the path to the one value of a leaf. */
export function lineOfKey(node: FrontMatterNode, key: string): number | undefined {
  if (node.kind === 'scalar') {
    return undefined;
  }
  if (node.kind === 'list') {
    return node.items.map((item) => lineOfKey(item, key)).find((line) => line !== undefined);
  }
  const lines = node.fields.map((field) =>
    field.key === key ? field.line : lineOfKey(field.value, key),
  );
  return lines.find((line) => line !== undefined);
}
