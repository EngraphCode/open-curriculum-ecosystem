/**
 * Says which shape an error is about.
 */

import type { Quad, Store } from 'n3';

import { isList } from './shape-lists.js';
import { sh } from './shape-table.js';

/** A node of the shapes graph that is a shape. */
export type ShapeNode = Quad['subject'];

/** The address of the nearest shape that leads to a node and has one. A cell of a list is no shape. */
function nearestAddress(shapes: Store, node: ShapeNode): string | undefined {
  const met = new Map([[node.id, node]]);
  // A map gives the entries that are added while it is walked, each one time.
  for (const below of met.values()) {
    for (const { subject } of shapes.getQuads(null, null, below, null)) {
      if (subject.termType === 'NamedNode' && !isList(shapes, subject)) {
        return subject.value;
      }
      met.set(subject.id, subject);
    }
  }
  return undefined;
}

/**
 * Name a shape by its address, or say where it is: by its path, and by the
 * nearest shape around it that has an address.
 */
export function nameOf(shapes: Store, shape: ShapeNode): string {
  if (shape.termType === 'NamedNode') {
    return `The shape ${shape.value}`;
  }
  const [path] = shapes.getObjects(shape, sh('path'), null);
  const around = nearestAddress(shapes, shape);
  const onPath = path?.termType === 'NamedNode' ? ` on the path ${path.value}` : '';
  const within = around === undefined ? '' : ` inside ${around}`;
  return `The shape with no address${onPath}${within}`;
}
