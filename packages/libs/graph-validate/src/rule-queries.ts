/**
 * Rules that are written as queries.
 */

import type { Quad } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';

import { listOnce } from './findings.js';
import { openGraph, type OpenGraph } from './open-graph.js';
import { toSeverity, type HeldRules } from './rules.js';
import { columnsOf, prepareSelect, runSelect, type Row } from './select.js';
import type { Finding, GraphError, Severity } from './types.js';
import type { QueryValues } from './values.js';

/**
 * A rule that SHACL Core cannot say, as a SPARQL query that returns the nodes
 * that break it.
 *
 * It returns exactly three columns: `?subject`, the node, which may be one with
 * no address; `?severity`, `sh:Violation` or `sh:Warning`; and `?message`, a text.
 */
export interface RuleQuery {
  /** The rule's whole address. */
  readonly rule: string;
  /** The query. */
  readonly text: string;
}

const COLUMNS = ['?subject', '?severity', '?message'];
const TEXTS: ReadonlySet<string> = new Set([
  'http://www.w3.org/2001/XMLSchema#string',
  'http://www.w3.org/1999/02/22-rdf-syntax-ns#langString',
]);

/** Say which rule an error is about. */
function ofRule(rule: string, error: GraphError): GraphError {
  return { ...error, message: `The rule ${rule}: ${error.message}` };
}

/** Refuse a rule that has no address, or that is held in two places. */
export function refuseNames(
  ruleQueries: readonly RuleQuery[],
  shapeRules: HeldRules,
): GraphError | undefined {
  const held = new Set(shapeRules.keys());
  for (const { rule } of ruleQueries) {
    if (!URL.canParse(rule)) {
      return {
        name: 'unnamed-rule',
        message: `A rule query is given with "${rule}" as its rule. Give it the rule's whole address.`,
      };
    }
    if (held.has(rule)) {
      return {
        name: 'rule-held-twice',
        message: `The rule ${rule} is held twice. Keep one of its two homes, a shape or a query.`,
      };
    }
    held.add(rule);
  }
  return undefined;
}

function prepareOne(text: string, values: QueryValues): Result<string, GraphError> {
  const query = prepareSelect(text, values);
  if (!query.ok) {
    return query;
  }
  const columns = columnsOf(query.value);
  if (!columns.ok) {
    return columns;
  }
  const names = columns.value;
  if (names.length === COLUMNS.length && COLUMNS.every((column) => names.includes(column))) {
    return query;
  }
  return err({
    name: 'bad-row',
    message: `it returns ${names.join(', ')}. It has to return ?subject, ?severity and ?message, and nothing else.`,
  });
}

/**
 * Read every rule query and put its values in, before any of them runs.
 */
export function prepareRules(
  ruleQueries: readonly RuleQuery[],
  values: QueryValues,
): Result<readonly RuleQuery[], GraphError> {
  const prepared: RuleQuery[] = [];
  for (const { rule, text } of ruleQueries) {
    const query = prepareOne(text, values);
    if (!query.ok) {
      return err(ofRule(rule, query.error));
    }
    prepared.push({ rule, text: query.value });
  }
  return ok(prepared);
}

function readSeverity(row: Row): Result<Severity, GraphError> {
  const term = row.get('severity');
  const severity = term?.termType === 'NamedNode' ? toSeverity(term.value) : undefined;
  return severity === undefined
    ? err({
        name: 'unknown-severity',
        message: `it returns ${term?.value ?? 'nothing'} as a ?severity. Return sh:Violation or sh:Warning.`,
      })
    : ok(severity);
}

function toFinding(rule: string, row: Row): Result<Finding, GraphError> {
  const subject = row.get('subject');
  if (subject === undefined || subject.termType === 'Literal') {
    return err({ name: 'bad-row', message: 'it returns a ?subject that is a text, or none.' });
  }
  const message = row.get('message');
  if (message?.termType !== 'Literal' || !TEXTS.has(message.datatype.value)) {
    return err({
      name: 'bad-row',
      message: `it returns a ?message for ${subject.value} that is not a text.`,
    });
  }
  const severity = readSeverity(row);
  return severity.ok
    ? ok({ rule, severity: severity.value, subject, message: message.value })
    : severity;
}

function runRule(
  graph: OpenGraph,
  { rule, text }: RuleQuery,
): Result<readonly Finding[], GraphError> {
  const rows = runSelect(graph, text);
  if (!rows.ok) {
    return rows;
  }
  const findings: Finding[] = [];
  for (const row of rows.value) {
    const finding = toFinding(rule, row);
    if (!finding.ok) {
      return finding;
    }
    findings.push(finding.value);
  }
  return ok(listOnce(findings));
}

/** Run rule queries that have been prepared, over one graph opened once. */
export function runRules(
  data: readonly Quad[],
  prepared: readonly RuleQuery[],
): Result<readonly Finding[], GraphError> {
  const graph = openGraph(data);
  if (!graph.ok) {
    return graph;
  }
  const findings: Finding[] = [];
  for (const query of prepared) {
    const found = runRule(graph.value, query);
    if (!found.ok) {
      return err(ofRule(query.rule, found.error));
    }
    for (const finding of found.value) {
      findings.push(finding);
    }
  }
  return ok(findings);
}
