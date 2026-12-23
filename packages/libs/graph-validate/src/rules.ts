/**
 * The rules that a graph of shapes holds.
 *
 * A rule is a shape that can report a fault: one with a target, or one reached
 * from such a shape through `sh:property`. A shape inside `sh:node`, `sh:or`,
 * `sh:xone`, `sh:and`, `sh:not` or `sh:qualifiedValueShape` reports nothing of
 * its own, so it is no rule and needs no address.
 */

import { SHACL } from '@oaknational/graph-core/vocab';
import { err, ok, type Result } from '@oaknational/result';
import type { Store } from 'n3';

import { nameOf, type ShapeNode } from './shape-names.js';
import { demands } from './shape-table.js';
import type { GraphError, Severity } from './types.js';

/** What a rule says of itself. */
export interface Rule {
  readonly severity: Severity;
  readonly message: string;
}

/**
 * The rules that shapes hold, by address. A shape that demands nothing but the
 * shapes of its properties has no more than its name here, since the engine
 * never gives it as the source of a result.
 */
export type HeldRules = ReadonlyMap<string, Rule | undefined>;

/** The shapes that can report: those with a target, and those they lead to by `sh:property`. */
function reportingShapes(shapes: Store, roots: readonly ShapeNode[]): Iterable<ShapeNode> {
  const found = new Map(roots.map((shape) => [shape.id, shape]));
  // A map gives the entries that are added while it is walked, each one time.
  for (const shape of found.values()) {
    for (const { object } of shapes.getQuads(shape, SHACL.property.value, null, null)) {
      if (object.termType === 'NamedNode' || object.termType === 'BlankNode') {
        found.set(object.id, object);
      }
    }
  }
  return found.values();
}

/** Read a severity, or `undefined` for one that no finding can have. */
export function toSeverity(address: string): Severity | undefined {
  if (address === SHACL.Violation.value) {
    return 'error';
  }
  return address === SHACL.Warning.value ? 'warning' : undefined;
}

function describeUnnamed(shapes: Store, shape: ShapeNode, messages: readonly string[]): GraphError {
  const said =
    messages.length === 0 ? 'It has no sh:message' : `It says "${messages.join('", "')}"`;
  return {
    name: 'unnamed-rule',
    message: `${nameOf(shapes, shape)} has no address of its own, so nothing names it in a finding. ${said}. Give it an address, which is the rule's name.`,
  };
}

function readSeverity(
  shape: ShapeNode,
  severities: readonly string[],
): Result<Severity, GraphError> {
  const severity = toSeverity(severities[0] ?? SHACL.Violation.value);
  return severity === undefined || severities.length > 1
    ? err({
        name: 'unknown-severity',
        message: `The shape ${shape.value} has the severity ${severities.join(' and ')}. Give it sh:Violation or sh:Warning, or none, which is sh:Violation.`,
      })
    : ok(severity);
}

/** Whether a shape demands no more than the shapes of its properties. */
function onlyGroups(shapes: Store, shape: ShapeNode): boolean {
  return shapes
    .getQuads(shape, null, null, null)
    .every((quad) => quad.predicate.value === SHACL.property.value || !demands(quad));
}

function toRule(shapes: Store, shape: ShapeNode): Result<Rule | undefined, GraphError> {
  const read = (term: string): readonly string[] =>
    shapes.getObjects(shape, term, null).map(({ value }) => value);
  const messages = read(SHACL.message.value);
  if (shape.termType !== 'NamedNode') {
    return err(describeUnnamed(shapes, shape, messages));
  }
  const severity = readSeverity(shape, read(SHACL.severity.value));
  if (!severity.ok) {
    return severity;
  }
  const [message] = messages;
  if (message === undefined && onlyGroups(shapes, shape)) {
    return ok(undefined);
  }
  return message === undefined || messages.length > 1
    ? err({
        name: 'no-message',
        message: `The shape ${shape.value} can report and has ${messages.length} sh:message. Give it exactly one.`,
      })
    : ok({ severity: severity.value, message });
}

/**
 * Read every rule of a graph of shapes, by its address, from the shapes with a
 * target, and refuse the shapes when one of them can report and does not say
 * what it is.
 */
export function readRules(
  shapes: Store,
  roots: readonly ShapeNode[],
): Result<HeldRules, GraphError> {
  const rules = new Map<string, Rule | undefined>();
  for (const shape of reportingShapes(shapes, roots)) {
    const rule = toRule(shapes, shape);
    if (!rule.ok) {
      return rule;
    }
    rules.set(shape.value, rule.value);
  }
  return ok(rules);
}
