/**
 * Refuses the shapes that the engine would accept and not check.
 *
 * Each of these was seen in the engine: it reports no fault for them, or the
 * wrong one, and says nothing. A rule that its author believes is running and
 * that checks nothing is worse than no rule.
 */

import { SHACL } from '@oaknational/graph-core/vocab';
import type { Quad, Store } from 'n3';

import { hasTarget, isShape, type ShapeNode } from './rules.js';
import { CORE_PROPERTIES, isShaclTerm, sh, YES_OR_NO } from './shacl-terms.js';
import type { GraphError } from './types.js';

function describe(node: ShapeNode): string {
  return node.termType === 'NamedNode' ? `The shape ${node.value}` : 'A shape with no address';
}

function unchecked(node: ShapeNode, fault: string): GraphError {
  return { name: 'unchecked-shape', message: `${describe(node)} ${fault}` };
}

/** Refuse the two terms by which a shape would call on SPARQL. */
function refuseSparql(shapes: Store): GraphError | undefined {
  const [constraint] = shapes.getSubjects(sh('sparql'), null, null);
  if (constraint !== undefined) {
    return {
      name: 'sparql-in-shape',
      message: `${describe(constraint)} holds sh:sparql, which is not run here. Write the constraint as a rule query.`,
    };
  }
  const [target] = shapes.getSubjects(sh('target'), null, null);
  return target === undefined
    ? undefined
    : {
        name: 'target-in-shape',
        message: `${describe(target)} holds sh:target, which is not run here. Write sh:targetClass, sh:targetNode, sh:targetSubjectsOf or sh:targetObjectsOf, or write the rule as a rule query.`,
      };
}

/** Refuse a statement that the engine passes over. */
function refuseTerm({ subject, predicate, object }: Quad): GraphError | undefined {
  if (isShaclTerm(predicate.value) && !CORE_PROPERTIES.has(predicate.value)) {
    return unchecked(subject, `holds ${predicate.value}, which is not a term of SHACL Core.`);
  }
  if (YES_OR_NO.has(predicate.value) && !['true', 'false'].includes(object.value)) {
    return unchecked(
      subject,
      `has "${object.value}" as its ${predicate.value}. Write true or false.`,
    );
  }
  return undefined;
}

/** Refuse a shape whose path the engine would pass over or misread. */
function refusePath(shapes: Store, shape: ShapeNode): GraphError | undefined {
  const paths = shapes.countQuads(shape, SHACL.path.value, null, null);
  if (paths !== 1 && shapes.countQuads(null, SHACL.property.value, shape, null) > 0) {
    return unchecked(
      shape,
      `is a value of sh:property and has ${paths} sh:path. Give it one path.`,
    );
  }
  if (paths > 0 && shapes.countQuads(shape, sh('and'), null, null) > 0) {
    return unchecked(
      shape,
      'has sh:and beside its sh:path, which the engine checks wrongly. Write sh:node [ sh:and ( ... ) ].',
    );
  }
  return undefined;
}

/** Refuse a shape for what it lacks. */
function refuseUnfinished(shapes: Store, shape: ShapeNode): GraphError | undefined {
  const holds = (term: string): boolean => shapes.countQuads(shape, sh(term), null, null) > 0;
  const isCounted = holds('qualifiedMinCount') || holds('qualifiedMaxCount');
  if (holds('qualifiedValueShape') && !isCounted) {
    return unchecked(
      shape,
      'has sh:qualifiedValueShape with no count. Give it sh:qualifiedMinCount or sh:qualifiedMaxCount.',
    );
  }
  if (!hasTarget(shapes, shape) && shapes.countQuads(null, null, shape, null) === 0) {
    return unchecked(
      shape,
      'has no target, and no other shape uses it. Give it one, such as sh:targetClass.',
    );
  }
  return undefined;
}

/**
 * Find the first thing in a graph of shapes that the engine would accept and
 * not check, as the error that says what to write instead.
 */
export function refuseUnchecked(shapes: Store): GraphError | undefined {
  const refusals = [
    (): GraphError | undefined => refuseSparql(shapes),
    ...shapes.getQuads(null, null, null, null).map((quad) => () => refuseTerm(quad)),
    ...shapes
      .getSubjects(null, null, null)
      .filter((node) => isShape(shapes, node))
      .map((shape) => () => refusePath(shapes, shape) ?? refuseUnfinished(shapes, shape)),
  ];
  for (const refuse of refusals) {
    const refusal = refuse();
    if (refusal !== undefined) {
      return refusal;
    }
  }
  return undefined;
}
