import { literal, namedNode } from '@oaknational/graph-core/data-factory';
import { describe, expect, it } from 'vitest';

import { check } from './check.js';
import { ex, turtle } from './test-helpers/turtle.js';
import type { Finding } from './types.js';

const PREFIXES = `PREFIX ex: <${ex('')}> PREFIX sh: <http://www.w3.org/ns/shacl#>`;
const RULE = ex('rules/query');

/** The findings of one query over one graph. An error of the check is no finding, and fails the test. */
async function findingsOf(data: string, select: string): Promise<readonly Finding[]> {
  const ruleQueries = [{ rule: RULE, text: `${PREFIXES} ${select}` }];
  const result = await check({ data: turtle(data), shapes: [], ruleQueries, values: {} });
  expect(result).toMatchObject({ ok: true });
  return result.ok ? result.value : [];
}

/** A query that gives one row, of these three terms. */
function row(subject: string, severity: string, message: string): string {
  return `SELECT (${subject} AS ?subject) (${severity} AS ?severity) (${message} AS ?message) {}`;
}

describe('a row that a rule query cannot fill', () => {
  it('is a finding that names the rule, the subject and the column, beside the others', async () => {
    const found = await findingsOf(
      'ex:a ex:title 2026 . ex:b ex:title "Seeds" .',
      `SELECT ?subject (sh:Warning AS ?severity) (CONCAT("Mend ", ?title) AS ?message) {
        ?subject ex:title ?title } ORDER BY ?subject`,
    );

    expect(found).toStrictEqual([
      {
        rule: RULE,
        severity: 'error',
        subject: namedNode(ex('a')),
        message: `The query of the rule ${RULE} could not fill a row about ${ex('a')}. Mend the query, and not the data: its ?message has no value, and has to be a text.`,
        notFilled: true,
      },
      { rule: RULE, severity: 'warning', subject: namedNode(ex('b')), message: 'Mend Seeds' },
    ]);
  });

  it('stands on the rule itself where the row has no subject, and says so', async () => {
    const [finding] = await findingsOf(
      'ex:a ex:title "Seeds" .',
      `SELECT ?subject (sh:Violation AS ?severity) ("m" AS ?message) {
        ?plan ex:title "Seeds" OPTIONAL { ?plan ex:serves ?subject } }`,
    );

    expect(finding).toMatchObject({ rule: RULE, subject: namedNode(RULE), notFilled: true });
    expect(finding?.message).toContain('No subject can be named');
  });

  it('says so where its subject is a node with no address', async () => {
    const [finding] = await findingsOf(
      'ex:a ex:part [ ex:title 2026 ] .',
      `SELECT ?subject (sh:Violation AS ?severity) (?title AS ?message) {
        ?subject ex:title ?title }`,
    );

    expect(finding).toMatchObject({ subject: { termType: 'BlankNode' }, notFilled: true });
    expect(finding?.message).toContain('could not fill a row about a node with no address.');
  });

  it.each([
    ['a text as its subject', row('"a"', 'sh:Violation', '"m"'), literal('a'), '?subject is "a"'],
    [
      'a number as its message',
      row('ex:a', 'sh:Violation', '1'),
      namedNode(ex('a')),
      '?message is "1"',
    ],
    ['another severity', row('ex:a', 'sh:Info', '"m"'), namedNode(ex('a')), '#Info'],
    [
      'a text as its severity',
      row('ex:a', 'STR(sh:Violation)', '"m"'),
      namedNode(ex('a')),
      '?severity is "http',
    ],
    ['no severity', row('ex:a', '?none', '"m"'), namedNode(ex('a')), '?severity has no value'],
  ])('is an error with %s, and says what the column holds', async (_, select, subject, said) => {
    const found = await findingsOf('ex:a ex:title "Seeds" .', select);

    expect(found).toMatchObject([{ severity: 'error', subject, notFilled: true }]);
    expect(found[0]?.message).toContain(said);
  });

  it('names every column that it could not fill', async () => {
    const [finding] = await findingsOf('ex:a ex:title "Seeds" .', row('?no', '?no', '?no'));

    expect(finding?.message).toMatch(/\?subject has no value.*\?severity has.*\?message has/u);
  });
});
