/**
 * Checks a graph against SHACL Core shapes.
 */

import { err, ok, type Result } from '@oaknational/result';
import { DataFactory, type Store } from 'n3';
import SHACLValidator from 'rdf-validate-shacl';

import { findRing } from './class-rings.js';
import { engineFailure } from './engine-failure.js';
import { listOnce } from './findings.js';
import type { HeldRules } from './rules.js';
import { isList } from './shape-lists.js';
import { fromEngineTerm } from './terms.js';
import type { Finding, GraphError } from './types.js';

type EngineReport = Awaited<ReturnType<SHACLValidator['validate']>>;
type EngineResult = EngineReport['results'][number];

/**
 * How the engine is run.
 *
 * `maxNodeChecks` stops the engine after it has checked one node against one
 * shape that many times, 50 when nothing is said, and it then reports no fault
 * and does not say that it stopped. 0 takes the limit away. The engine's types
 * do not name the option.
 *
 * `allowNamedNodeInList` has the engine read a path that is a list with an address. Without it,
 * the address of the list is taken for a property, which no node has. Every other list is read
 * either way.
 */
const ENGINE_OPTIONS = { allowNamedNodeInList: true, maxNodeChecks: 0 };

/** The property at fault. The engine gives null where there is no path, and a list may have an address. */
function pathOf({ path }: EngineResult, shapes: Store): Pick<Finding, 'path'> {
  return path?.termType === 'NamedNode' && !isList(shapes, DataFactory.namedNode(path.value))
    ? { path: path.value }
    : {};
}

function toFinding(
  result: EngineResult,
  shapes: Store,
  rules: HeldRules,
): Result<Finding, GraphError> {
  const address = result.sourceShape.value;
  const rule = rules.get(address);
  const subject = fromEngineTerm(result.focusNode);
  if (rule === undefined || subject === undefined || subject.termType === 'TripleTerm') {
    return err({
      name: 'engine-failed',
      message: `The engine gave a result that has no rule, or a subject that no finding can hold: shape ${address}, subject ${result.focusNode.value}.`,
    });
  }
  const path = pathOf(result, shapes);
  // The engine gives null for a value that a result does not have.
  const value = result.value === null ? undefined : fromEngineTerm(result.value);
  return ok({ rule: address, ...rule, subject, ...path, ...(value && { value }) });
}

function toFindings(
  report: EngineReport,
  shapes: Store,
  rules: HeldRules,
): Result<readonly Finding[], GraphError> {
  const findings: Finding[] = [];
  for (const result of report.results) {
    const finding = toFinding(result, shapes, rules);
    if (!finding.ok) {
      return finding;
    }
    findings.push(finding.value);
  }
  return ok(listOnce(findings));
}

/** Say what the engine could not do, and why where that can be told. */
function describeFailure(error: unknown, data: Store, shapes: Store): string {
  if (!(error instanceof RangeError)) {
    return 'The shapes could not be run';
  }
  const ring = findRing(data) ?? findRing(shapes);
  return ring === undefined
    ? 'The shapes could not be run to an end. Look for a list with very many members in the data, or for shapes that are nested very deep'
    : `The shapes could not be run to an end. The class ${ring} is a subclass of itself, directly or through others`;
}

/**
 * Check a graph against shapes, and give each fault once.
 *
 * The rule, its message and its severity are read from the shape that gave the
 * result, since the engine puts messages of its own in place of some. Its
 * `conforms` is not passed on.
 */
export async function validate(
  data: Store,
  shapes: Store,
  rules: HeldRules,
): Promise<Result<readonly Finding[], GraphError>> {
  try {
    const report = await new SHACLValidator(shapes, ENGINE_OPTIONS).validate(data);
    return toFindings(report, shapes, rules);
  } catch (error) {
    return err(engineFailure(error, describeFailure(error, data, shapes)));
  }
}
