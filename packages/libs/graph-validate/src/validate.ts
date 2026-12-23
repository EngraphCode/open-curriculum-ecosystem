/**
 * Checks a graph against SHACL Core shapes.
 */

import { err, ok, type Result } from '@oaknational/result';
import type { Store } from 'n3';
import SHACLValidator from 'rdf-validate-shacl';

import { engineFailure } from './engine-failure.js';
import type { Rule } from './rules.js';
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
 */
const ENGINE_OPTIONS = { allowNamedNodeInList: false, maxNodeChecks: 0 };

function toFinding(
  result: EngineResult,
  rules: ReadonlyMap<string, Rule>,
): Result<Finding, GraphError> {
  const address = result.sourceShape.value;
  const rule = rules.get(address);
  const subject = fromEngineTerm(result.focusNode);
  if (rule === undefined || subject === undefined || subject.termType === 'Literal') {
    return err({
      kind: 'engine-failed',
      message: `The engine gave a result that has no rule or no node as its subject: shape ${address}, subject ${result.focusNode.value}.`,
    });
  }
  // The engine gives null for a path or a value that a result does not have.
  const path = result.path?.termType === 'NamedNode' ? { path: result.path.value } : {};
  const value = result.value === null ? undefined : fromEngineTerm(result.value);
  return ok({ rule: address, ...rule, subject, ...path, ...(value && { value }) });
}

function toFindings(
  report: EngineReport,
  rules: ReadonlyMap<string, Rule>,
): Result<readonly Finding[], GraphError> {
  const findings = new Map<string, Finding>();
  for (const result of report.results) {
    const finding = toFinding(result, rules);
    if (!finding.ok) {
      return finding;
    }
    findings.set(JSON.stringify(finding.value), finding.value);
  }
  return ok([...findings.values()]);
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
  rules: ReadonlyMap<string, Rule>,
): Promise<Result<readonly Finding[], GraphError>> {
  try {
    const report = await new SHACLValidator(shapes, ENGINE_OPTIONS).validate(data);
    return toFindings(report, rules);
  } catch (error) {
    return err(engineFailure(error, 'The shapes could not be run'));
  }
}
