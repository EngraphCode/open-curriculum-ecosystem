/**
 * The rules that a graph of shapes holds.
 *
 * A rule is a shape that can report a fault: one with a target, or one reached
 * from such a shape through `sh:property`. A shape inside `sh:node`, `sh:or`,
 * `sh:xone`, `sh:and`, `sh:not` or `sh:qualifiedValueShape` reports nothing of
 * its own, so it is no rule and needs no address.
 */

import { RDFS, SHACL } from '@oaknational/graph-core/vocab';
import { err, ok, type Result } from '@oaknational/result';
import type { Quad, Store } from 'n3';

import { CONSTRAINTS, SHAPE_TYPES, TARGETS } from './shacl-terms.js';
import type { GraphError, Severity } from './types.js';

const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';

/** A node of the shapes graph that is a shape. */
export type ShapeNode = Quad['subject'];

/** What a rule says of itself. */
export interface Rule {
  readonly severity: Severity;
  readonly message: string;
}

/** Whether a node of the shapes graph is a shape. */
export function isShape(shapes: Store, node: ShapeNode): boolean {
  return shapes
    .getQuads(node, null, null, null)
    .some(
      ({ predicate, object }) =>
        CONSTRAINTS.has(predicate.value) ||
        (predicate.value === RDF_TYPE && SHAPE_TYPES.has(object.value)),
    );
}

/**
 * Whether a shape has nodes of its own to check. A shape that is also a class
 * checks the members of that class.
 */
export function hasTarget(shapes: Store, shape: ShapeNode): boolean {
  return shapes
    .getQuads(shape, null, null, null)
    .some(
      ({ predicate, object }) =>
        TARGETS.has(predicate.value) ||
        (predicate.value === RDF_TYPE && object.value === RDFS.Class.value),
    );
}

function reportingShapes(shapes: Store): ReadonlyMap<string, ShapeNode> {
  const found = new Map<string, ShapeNode>();
  const waiting = shapes
    .getSubjects(null, null, null)
    .filter((node) => isShape(shapes, node) && hasTarget(shapes, node));
  for (let shape = waiting.pop(); shape !== undefined; shape = waiting.pop()) {
    if (!found.has(shape.id)) {
      found.set(shape.id, shape);
      waiting.push(
        ...shapes
          .getQuads(shape, SHACL.property.value, null, null)
          .flatMap(({ object }) =>
            object.termType === 'NamedNode' || object.termType === 'BlankNode' ? [object] : [],
          ),
      );
    }
  }
  return found;
}

/** Read a severity, or `undefined` for one that no finding can have. */
export function toSeverity(address: string): Severity | undefined {
  if (address === SHACL.Violation.value) {
    return 'error';
  }
  return address === SHACL.Warning.value ? 'warning' : undefined;
}

function describeUnnamed(messages: readonly string[]): GraphError {
  const said =
    messages.length === 0 ? 'it has no sh:message' : `it says "${messages.join('", "')}"`;
  return {
    kind: 'unnamed-rule',
    message: `A shape that can report has no address (${said}). Give it one: the address is the rule's name.`,
  };
}

function toRule(shapes: Store, shape: ShapeNode): Result<Rule, GraphError> {
  const read = (term: string): readonly string[] =>
    shapes.getObjects(shape, term, null).map(({ value }) => value);
  const messages = read(SHACL.message.value);
  if (shape.termType !== 'NamedNode') {
    return err(describeUnnamed(messages));
  }
  const [message] = messages;
  if (message === undefined || messages.length > 1) {
    return err({
      kind: 'no-message',
      message: `The shape ${shape.value} can report and has ${messages.length} sh:message. Give it exactly one.`,
    });
  }
  const severities = read(SHACL.severity.value);
  const severity = toSeverity(severities[0] ?? SHACL.Violation.value);
  if (severity === undefined || severities.length > 1) {
    return err({
      kind: 'unknown-severity',
      message: `The shape ${shape.value} has the severity ${severities.join(' and ')}. Give it sh:Violation or sh:Warning, or none, which is sh:Violation.`,
    });
  }
  return ok({ severity, message });
}

/**
 * Read every rule of a graph of shapes, by its address, and refuse the shapes
 * when one of them can report and does not say what it is.
 */
export function readRules(shapes: Store): Result<ReadonlyMap<string, Rule>, GraphError> {
  const rules = new Map<string, Rule>();
  for (const shape of reportingShapes(shapes).values()) {
    const rule = toRule(shapes, shape);
    if (!rule.ok) {
      return rule;
    }
    rules.set(shape.value, rule.value);
  }
  return ok(rules);
}
