/**
 * Looks for `sh:nodeKind` where it would be asked of a whole statement.
 *
 * The value of `rdf:reifies` is the statement that an id stands for. The engine's `sh:nodeKind`
 * passes one whatever kind it asks for, so such a rule would check nothing.
 */

import type { Store } from 'n3';

import { stepsOf } from './shape-lists.js';
import { nameOf, type ShapeNode } from './shape-names.js';
import { usedBy } from './shape-rings.js';
import { sh } from './shape-table.js';
import { REIFIES } from './terms.js';

/** Whether what a shape checks may be whole statements, where it may be given one or not. */
function checksStatements(shapes: Store, shape: ShapeNode, isGiven: boolean): boolean {
  const [path] = shapes.getObjects(shape, sh('path'), null);
  for (const { property, way } of path === undefined ? [] : stepsOf(shapes, path).toReversed()) {
    if (property === REIFIES && way !== sh('inversePath')) {
      return true;
    }
    // Only a step that may be taken no times can end where it began.
    if (way !== sh('zeroOrMorePath')) {
      return false;
    }
  }
  return isGiven;
}

/** Name each shape that asks for the kind of a whole statement. The shapes have been read. */
export function askedOfStatements(shapes: Store, all: Iterable<ShapeNode>): readonly string[] {
  const found = new Map<string, ShapeNode>();
  for (const shape of all) {
    const isTargeted = shapes.countQuads(shape, sh('targetObjectsOf'), REIFIES, null) > 0;
    if (checksStatements(shapes, shape, isTargeted)) {
      found.set(shape.id, shape);
    }
  }
  // A map gives the entries that are added while it is walked, each one time.
  for (const shape of found.values()) {
    for (const used of usedBy(shapes, shape)) {
      const isNode = used.termType === 'NamedNode' || used.termType === 'BlankNode';
      if (isNode && checksStatements(shapes, used, true)) {
        found.set(used.id, used);
      }
    }
  }
  return [...found.values()]
    .filter((shape) => shapes.countQuads(shape, sh('nodeKind'), null, null) > 0)
    .map(
      (shape) =>
        `${nameOf(shapes, shape)} holds sh:nodeKind for the value of rdf:reifies, which is a whole statement, and the engine passes one whatever kind is asked for. Leave it out there.`,
    );
}
