/**
 * Looks for a constraint that would pass a whole statement in silence.
 *
 * The value of `rdf:reifies` is the statement that an id stands for. The engine's `sh:nodeKind`
 * passes one whatever kind it asks for, and its `sh:pattern` reads an empty text in place of one,
 * so such a rule would check nothing that it says.
 */

import type { Store } from 'n3';

import { stepsOf } from './shape-lists.js';
import { nameOf, type ShapeNode } from './shape-names.js';
import { usedBy } from './shape-rings.js';
import { sh } from './shape-table.js';
import { REIFIES } from './terms.js';

/**
 * The constraints that the engine does not hold a whole statement to. Every other one that
 * `shape-table.ts` takes gives a statement its right answer. A new row there is tried on a
 * statement first, and stands here too where the engine passes one in silence.
 */
const SILENT_ON_STATEMENTS = ['nodeKind', 'pattern'] as const;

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

/** Name each such constraint that a shape asks of a whole statement. The shapes have been read. */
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
  return [...found.values()].flatMap((shape) =>
    SILENT_ON_STATEMENTS.filter((term) => shapes.countQuads(shape, sh(term), null, null) > 0).map(
      (term) =>
        `${nameOf(shapes, shape)} holds sh:${term} for the value of rdf:reifies, which is a whole statement. The engine does not hold one to it, and can pass it in silence. Leave it out there.`,
    ),
  );
}
