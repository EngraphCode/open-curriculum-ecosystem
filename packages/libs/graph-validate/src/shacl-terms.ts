/**
 * The terms of SHACL Core, by what they do in a shape.
 *
 * @see https://www.w3.org/TR/shacl/
 */

import { SHACL } from '@oaknational/graph-core/vocab';

const SH = 'http://www.w3.org/ns/shacl#';

/** The whole address of a SHACL term. */
export function sh(name: string): string {
  return SH + name;
}

/** Whether an address is in the SHACL namespace. */
export function isShaclTerm(address: string): boolean {
  return address.startsWith(SH);
}

/** The types that say a node is a shape. */
export const SHAPE_TYPES: ReadonlySet<string> = new Set([
  SHACL.NodeShape.value,
  SHACL.PropertyShape.value,
]);

/** What gives a shape the nodes it checks. */
export const TARGETS: ReadonlySet<string> = new Set([
  SHACL.targetClass.value,
  SHACL.targetNode.value,
  SHACL.targetSubjectsOf.value,
  SHACL.targetObjectsOf.value,
]);

/** What a shape demands of a node. */
export const CONSTRAINTS: ReadonlySet<string> = new Set(
  [
    'class',
    'datatype',
    'nodeKind',
    'minCount',
    'maxCount',
    'minExclusive',
    'minInclusive',
    'maxExclusive',
    'maxInclusive',
    'minLength',
    'maxLength',
    'pattern',
    'languageIn',
    'uniqueLang',
    'equals',
    'disjoint',
    'lessThan',
    'lessThanOrEquals',
    'not',
    'and',
    'or',
    'xone',
    'node',
    'property',
    'qualifiedValueShape',
    'closed',
    'hasValue',
    'in',
  ].map(sh),
);
