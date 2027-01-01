/**
 * Reads the rows of a rule query as findings.
 *
 * Odd data can leave a row with a column that the query could not fill, as
 * `CONCAT("Mend ", ?title)` does where a title is a number. That row must cost no
 * other finding, so each row gives one, whatever is in it.
 */

import { namedNode } from '@oaknational/graph-core/data-factory';

import { toSeverity } from './rules.js';
import type { Row } from './select.js';
import { isNode, type HeldTerm } from './terms.js';
import type { Finding, Severity } from './types.js';

const TEXTS: ReadonlySet<string> = new Set([
  'http://www.w3.org/2001/XMLSchema#string',
  'http://www.w3.org/1999/02/22-rdf-syntax-ns#langString',
]);

function show(term: HeldTerm): string {
  if (term.termType === 'BlankNode') {
    return 'a node with no address';
  }
  if (term.termType === 'TripleTerm') {
    return `the statement of ${term.predicate.value} on ${show(term.subject)}`;
  }
  return term.termType === 'Literal' ? `"${term.value}"` : term.value;
}

function readSeverity(term: HeldTerm | undefined): Severity | undefined {
  return term?.termType === 'NamedNode' ? toSeverity(term.value) : undefined;
}

function readMessage(term: HeldTerm | undefined): string | undefined {
  return term?.termType === 'Literal' && TEXTS.has(term.datatype.value) ? term.value : undefined;
}

/** Say what a column holds, and what it has to be. */
function misfilled(row: Row, column: string, wanted: string): string {
  const term = row.get(column);
  const held = term === undefined ? 'has no value' : `is ${show(term)}`;
  return `its ?${column} ${held}, and has to be ${wanted}`;
}

/** The finding for a row that the query could not fill. The fault is the query's. */
function notFilled(rule: string, row: Row, faults: readonly string[]): Finding {
  const subject = row.get('subject');
  const about =
    subject === undefined
      ? 'a row. No subject can be named, since the row has none'
      : `a row about ${show(subject)}`;
  return {
    rule,
    severity: 'error',
    subject: subject === undefined || subject.termType === 'TripleTerm' ? namedNode(rule) : subject,
    message: `The query of the rule ${rule} could not fill ${about}. Mend the query, and not the data: ${faults.join('; ')}.`,
    notFilled: true,
  };
}

/** Read a row of a rule query as a finding. */
export function toFinding(rule: string, row: Row): Finding {
  const subject = row.get('subject');
  const severity = readSeverity(row.get('severity'));
  const message = readMessage(row.get('message'));
  if (isNode(subject) && severity !== undefined && message !== undefined) {
    return { rule, severity, subject, message };
  }
  return notFilled(rule, row, [
    ...(isNode(subject) ? [] : [misfilled(row, 'subject', 'a node')]),
    ...(severity === undefined ? [misfilled(row, 'severity', 'sh:Violation or sh:Warning')] : []),
    ...(message === undefined ? [misfilled(row, 'message', 'a text')] : []),
  ]);
}
