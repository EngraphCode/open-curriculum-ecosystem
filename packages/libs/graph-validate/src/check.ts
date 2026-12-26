/**
 * Checks a graph against its rules.
 */

import type { Quad } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';
import type { Store } from 'n3';

import { engineFailure } from './engine-failure.js';
import { prepareRules, refuseNames, runRules, type RuleQuery } from './rule-queries.js';
import { readShapes } from './read-shapes.js';
import { readRules, type HeldRules } from './rules.js';
import { toShapeGraph } from './shape-graph.js';
import type { Finding, GraphError } from './types.js';
import { validate } from './validate.js';
import type { QueryValues } from './values.js';

/**
 * What {@link check} is given.
 */
export interface CheckInput {
  /**
   * The graph to check. What stands in a graph with a name is not checked, and only a rule query
   * that asks for that graph by its name sees it.
   */
  readonly data: readonly Quad[];
  /** The shapes, in SHACL Core. Every shape that one of them uses is among them. */
  readonly shapes: readonly Quad[];
  /** The rules that SHACL Core cannot say. */
  readonly ruleQueries: readonly RuleQuery[];
  /** The values that the rule queries ask for, such as the time. */
  readonly values: QueryValues;
}

/** The rules, read and ready to run. */
interface ReadyRules {
  readonly shapes: Store;
  readonly shapeRules: HeldRules;
  readonly queries: readonly RuleQuery[];
}

function readShapeRules(input: readonly Quad[]): Result<Omit<ReadyRules, 'queries'>, GraphError> {
  const shapes = toShapeGraph(input);
  if (!shapes.ok) {
    return shapes;
  }
  const roots = readShapes(shapes.value);
  if (!roots.ok) {
    return roots;
  }
  const shapeRules = readRules(shapes.value, roots.value);
  return shapeRules.ok ? ok({ shapes: shapes.value, shapeRules: shapeRules.value }) : shapeRules;
}

function readyRules(input: CheckInput): Result<ReadyRules, GraphError> {
  const read = readShapeRules(input.shapes);
  if (!read.ok) {
    return read;
  }
  const refusal = refuseNames(input.ruleQueries, read.value.shapeRules);
  if (refusal !== undefined) {
    return err(refusal);
  }
  const queries = prepareRules(input.ruleQueries, input.values);
  return queries.ok ? ok({ ...read.value, queries: queries.value }) : queries;
}

async function checkAll(input: CheckInput): Promise<Result<readonly Finding[], GraphError>> {
  const rules = readyRules(input);
  if (!rules.ok) {
    return rules;
  }
  const data = toShapeGraph(input.data.filter(({ graph }) => graph.termType === 'DefaultGraph'));
  if (!data.ok) {
    return data;
  }
  const { shapes, shapeRules, queries } = rules.value;
  const byShapes = await validate(data.value, shapes, shapeRules);
  if (!byShapes.ok) {
    return byShapes;
  }
  const byQueries = runRules(input.data, queries);
  return byQueries.ok ? ok([...byShapes.value, ...byQueries.value]) : byQueries;
}

/**
 * Check a graph against its rules, and return every fault: first those that the
 * shapes find, then those of each rule query, in the order given.
 *
 * All the rules are read before anything runs. They are refused when a shape
 * that can report has no address, no message of its own or a severity that is
 * neither `sh:Violation` nor `sh:Warning`; when the shapes say anything that is
 * not supported here; when a rule has two homes; and when a
 * rule query is not what {@link RuleQuery} says.
 */
export async function check(input: CheckInput): Promise<Result<readonly Finding[], GraphError>> {
  try {
    return await checkAll(input);
  } catch (error) {
    return err(engineFailure(error, 'The check could not be made'));
  }
}
