/**
 * Looks for a shape on which the SHACL engine might never come to an end.
 */

import type { Store, Term } from 'n3';

import { comesBack } from './rings.js';
import { readList } from './shape-lists.js';
import type { ShapeNode } from './shape-names.js';
import { rowOf } from './shape-table.js';

/** The shapes that a shape uses. */
export function usedBy(shapes: Store, shape: Term): readonly Term[] {
  return shapes.getQuads(shape, null, null, null).flatMap(({ predicate, object }) => {
    const row = rowOf(predicate.value);
    if (row?.value !== 'shape') {
      return [];
    }
    return row.list === true ? (readList(shapes, object) ?? []) : [object];
  });
}

/** Whether a shape uses itself, directly or through others. */
export function usesItself(shapes: Store, shape: ShapeNode): boolean {
  return comesBack<Term>(shape, (used) => usedBy(shapes, used));
}
