/**
 * Checks a graph against its rules.
 */

import type { Quad } from '@oaknational/graph-core/term';
import { err, type Result } from '@oaknational/result';

import { readRules } from './rules.js';
import { toShapeGraph } from './shape-graph.js';
import type { Finding, GraphError } from './types.js';
import { refuseUnchecked } from './unchecked-shapes.js';
import { validate } from './validate.js';

/**
 * What {@link check} is given.
 */
export interface CheckInput {
  /** The graph to check. All its graphs are read as one. */
  readonly data: readonly Quad[];
  /** The shapes, in SHACL Core. */
  readonly shapes: readonly Quad[];
}

/**
 * Check a graph against its rules, and return every fault.
 *
 * The shapes are read before anything runs, and are refused when one of them
 * can report and has no address, no message of its own or a severity that is
 * neither `sh:Violation` nor `sh:Warning`. They are refused too when they hold
 * something that the engine would accept and not check.
 */
export async function check(input: CheckInput): Promise<Result<readonly Finding[], GraphError>> {
  const shapes = toShapeGraph(input.shapes);
  if (!shapes.ok) {
    return shapes;
  }
  const unchecked = refuseUnchecked(shapes.value);
  if (unchecked !== undefined) {
    return err(unchecked);
  }
  const rules = readRules(shapes.value);
  if (!rules.ok) {
    return rules;
  }
  const data = toShapeGraph(input.data);
  return data.ok ? validate(data.value, shapes.value, rules.value) : data;
}
