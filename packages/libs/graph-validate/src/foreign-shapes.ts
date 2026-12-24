/**
 * What shapes may ask for elsewhere, and not here: SPARQL, and other files.
 */

import type { Store } from 'n3';

import { nameOf } from './shape-names.js';
import { sh } from './shape-table.js';
import type { GraphError } from './types.js';

const OWL_IMPORTS = 'http://www.w3.org/2002/07/owl#imports';

/** Refuse the two terms by which a shape would call on SPARQL. */
export function refuseSparql(shapes: Store): GraphError | undefined {
  const [constraint] = shapes.getSubjects(sh('sparql'), null, null);
  if (constraint !== undefined) {
    return {
      name: 'sparql-in-shape',
      message: `${nameOf(shapes, constraint)} holds sh:sparql, which is not run here. Write the constraint as a rule query.`,
    };
  }
  const [target] = shapes.getSubjects(sh('target'), null, null);
  return (
    target && {
      name: 'target-in-shape',
      message: `${nameOf(shapes, target)} holds sh:target, which is not run here. Write sh:targetClass, sh:targetNode, sh:targetSubjectsOf or sh:targetObjectsOf, or write the rule as a rule query.`,
    }
  );
}

/** Say which shapes would have to be fetched. */
export function imported(shapes: Store): readonly string[] {
  return shapes
    .getObjects(null, OWL_IMPORTS, null)
    .map(
      ({ value }) =>
        `The shapes ask for ${value}, by owl:imports, and nothing is fetched here. Hand over its shapes with the others, and leave the import out.`,
    );
}
