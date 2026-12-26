/**
 * Front matter without some of its fields or its values.
 *
 * @packageDocumentation
 */

import type { FrontMatterField, FrontMatterMap, FrontMatterNode } from './types.js';

/** What is taken out. */
interface LeftOut {
  readonly field?: (field: FrontMatterField) => boolean;
  readonly value?: (node: FrontMatterNode) => boolean;
}

/** Take fields and values out, and with them each list and each group that nothing is then left in. */
export function leaveOut({ kind, fields }: FrontMatterMap, out: LeftOut): FrontMatterMap {
  const kept = fields.flatMap((field) => {
    const value = out.field?.(field) === true ? undefined : keptOf(field.value, out);
    return value === undefined ? [] : [{ ...field, value }];
  });
  return { kind, fields: kept };
}

function keptOf(node: FrontMatterNode, out: LeftOut): FrontMatterNode | undefined {
  if (out.value?.(node) === true) {
    return undefined;
  }
  if (node.kind === 'scalar') {
    return node;
  }
  const kept =
    node.kind === 'map'
      ? leaveOut(node, out)
      : { ...node, items: node.items.flatMap((item) => keptOf(item, out) ?? []) };
  return sizeOf(kept) === 0 && sizeOf(node) > 0 ? undefined : kept;
}

const sizeOf = (node: Exclude<FrontMatterNode, { kind: 'scalar' }>): number =>
  node.kind === 'map' ? node.fields.length : node.items.length;
