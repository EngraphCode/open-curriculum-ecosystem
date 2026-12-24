import { blankNode, literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { check } from './check.js';
import { ex, turtle } from './test-helpers/turtle.js';

const PREFIXES = `PREFIX ex: <${ex('')}> PREFIX sh: <http://www.w3.org/ns/shacl#>`;
const CAP = ex('rules/cap');
const OTHER = ex('rules/other');
const STATE = ex('rules/state');

const data = turtle(`
  ex:a a ex:Plan ; ex:serves ex:x .
  ex:b a ex:Plan ; ex:serves ex:x .
  ex:c a ex:Plan ; ex:serves ex:y ; ex:state ex:lost ; ex:part [] .
`);
const shapes = turtle(`
  rule:state a sh:NodeShape ; sh:targetObjectsOf ex:state ; sh:message "no plan is lost" ;
    sh:in ( ex:live ) .
`);
const cap = `${PREFIXES}
  SELECT ?subject ?severity ?message {
    { SELECT ?subject (COUNT(?plan) AS ?count) { ?plan ex:serves ?subject } GROUP BY ?subject }
    FILTER(?count > <urn:value:cap>)
    BIND(sh:Warning AS ?severity) BIND("too many plans serve this" AS ?message)
  }`;
const values = { cap: literal('1', namedNode('http://www.w3.org/2001/XMLSchema#integer')) };

/** A query that gives one row, of these three terms. */
function row(subject: string, severity: string, message: string): string {
  return `${PREFIXES} SELECT (${subject} AS ?subject) (${severity} AS ?severity) (${message} AS ?message) {}`;
}

/** Check with one query, and give the name and the message of the error. */
async function refusal(text: string): Promise<string> {
  const ruleQueries = [{ rule: CAP, text }];
  const result = await check({ data, shapes: [], ruleQueries, values: {} });
  return result.ok ? 'accepted' : `${result.error.name}: ${result.error.message}`;
}

describe('check, with rule queries', () => {
  it('lists what the shapes find, and then what the queries find', async () => {
    const ruleQueries = [
      { rule: CAP, text: cap },
      { rule: OTHER, text: row('ex:a', 'sh:Violation', '"b"@en') },
    ];

    expect(await check({ data, shapes, ruleQueries, values })).toStrictEqual(
      ok([
        {
          rule: STATE,
          severity: 'error',
          subject: namedNode(ex('lost')),
          message: 'no plan is lost',
          value: namedNode(ex('lost')),
        },
        {
          rule: CAP,
          severity: 'warning',
          subject: namedNode(ex('x')),
          message: 'too many plans serve this',
        },
        { rule: OTHER, severity: 'error', subject: namedNode(ex('a')), message: 'b' },
      ]),
    );
  });

  it('gives a subject that has no address by the label it has in the data', async () => {
    const part = namedNode(ex('part'));
    const parts = [
      quad(namedNode(ex('a')), part, blankNode('b7')),
      quad(namedNode(ex('a')), part, blankNode('n3-12')),
      quad(namedNode(ex('a')), part, namedNode(ex('x'))),
    ];
    const text = `${PREFIXES} SELECT ?subject (sh:Violation AS ?severity) ("m" AS ?message) {
      ex:a ex:part ?subject }`;
    const ruleQueries = [{ rule: CAP, text }];

    const result = await check({ data: parts, shapes: [], ruleQueries, values: {} });

    const subjects = result.ok ? result.value.map(({ subject }) => subject) : [];
    expect(subjects).toHaveLength(3);
    expect(subjects).toEqual(expect.arrayContaining(parts.map(({ object }) => object)));
  });

  it.each([
    ['ASC', 'a; b; c'],
    ['DESC', 'c; b; a'],
  ])('joins the names of a group in the order that %s gives them', async (order, message) => {
    const plans = ['b', 'c', 'a'].map((name) =>
      quad(namedNode(ex(name)), namedNode(ex('name')), literal(name)),
    );
    const text = `${PREFIXES}
      SELECT ?subject (sh:Warning AS ?severity) ?message {
        SELECT ?subject (GROUP_CONCAT(?name; separator="; ") AS ?message) {
          SELECT (ex:x AS ?subject) ?name { ?plan ex:name ?name } ORDER BY ${order}(?name)
        } GROUP BY ?subject
      }`;
    const ruleQueries = [{ rule: CAP, text }];

    expect(await check({ data: plans, shapes: [], ruleQueries, values: {} })).toStrictEqual(
      ok([{ rule: CAP, severity: 'warning', subject: namedNode(ex('x')), message }]),
    );
  });

  it('lists the same finding once', async () => {
    const text = `${PREFIXES} SELECT ?subject ?severity ?message {
      ?plan a ex:Plan BIND(ex:x AS ?subject) BIND(sh:Violation AS ?severity) BIND("m" AS ?message) }`;

    const result = await check({
      data,
      shapes: [],
      ruleQueries: [{ rule: CAP, text }],
      values: {},
    });

    expect(result).toStrictEqual(
      ok([{ rule: CAP, severity: 'error', subject: namedNode(ex('x')), message: 'm' }]),
    );
  });

  it('lists more findings than a call can take arguments', async () => {
    const plans = Array.from({ length: 360 }, (_, index) =>
      quad(namedNode(ex(`plan-${index}`)), namedNode(ex('serves')), namedNode(ex('x'))),
    );
    const text = `${PREFIXES}
      SELECT ?subject (sh:Violation AS ?severity) (CONCAT(STR(?subject), STR(?b)) AS ?message) {
        ?subject ex:serves ex:x . ?b ex:serves ex:x }`;
    const ruleQueries = [{ rule: CAP, text }];

    const result = await check({ data: plans, shapes: [], ruleQueries, values: {} });

    expect(result.ok && result.value.length).toBe(129_600);
  }, 30_000);

  it('accepts a value that no rule query asks for', async () => {
    expect(await check({ data: [], shapes, ruleQueries: [], values })).toStrictEqual(ok([]));
  });

  it.each([
    ['a shape and a query', STATE, [{ rule: STATE, text: 'not read' }]],
    [
      'two queries',
      CAP,
      [
        { rule: CAP, text: 'not read' },
        { rule: CAP, text: 'not read' },
      ],
    ],
  ])('refuses a rule held in %s, before it reads a query', async (_, rule, ruleQueries) => {
    const result = await check({ data, shapes, ruleQueries, values });

    expect(result).toMatchObject({ ok: false, error: { name: 'rule-held-twice' } });
    expect(!result.ok && result.error.message).toContain(rule);
  });

  it('refuses a rule that is held by a shape with no message of its own', async () => {
    const grouping = turtle(`
      rule:cap sh:targetClass ex:Plan ; sh:property rule:name .
      rule:name sh:path ex:name ; sh:minCount 1 ; sh:message "m" .
    `);
    const ruleQueries = [{ rule: CAP, text: cap }];

    expect(await check({ data, shapes: grouping, ruleQueries, values })).toMatchObject({
      ok: false,
      error: { name: 'rule-held-twice' },
    });
  });

  it('refuses a rule whose name is no whole address', async () => {
    const ruleQueries = [{ rule: 'cap', text: cap }];

    expect(await check({ data, shapes, ruleQueries, values })).toMatchObject({
      ok: false,
      error: { name: 'unnamed-rule' },
    });
  });
});

describe('a rule query that is refused', () => {
  it.each([
    ['one column short', 'SELECT ?subject ?severity { ?subject ?severity <urn:none> }'],
    [
      'one column over',
      'SELECT ?subject ?severity ?message ?rule { ?subject ?severity <urn:none> }',
    ],
    ['a column misspelt', 'SELECT ?subject ?severity ?mesage { ?subject ?severity <urn:none> }'],
  ])('has %s, and is refused although it gives no row', async (_, text) => {
    const said = await refusal(text);

    expect(said).toMatch(/^bad-row: .*\?subject, \?severity and \?message/u);
    expect(said).toContain(CAP);
  });

  it('names its columns in the order in which the query gives them', async () => {
    const said = await refusal('SELECT ?severity ?rule ?subject { ?subject ?severity <urn:none> }');

    expect(said).toContain('it returns ?severity, ?rule, ?subject. ');
  });

  it.each([
    ['a call on a server', 'SELECT * { SERVICE SILENT <urn:s> {} }', 'service-refused'],
    ['another form', 'ASK {}', 'not-a-select'],
    ['an update', 'PREFIX ex: <urn:x:> INSERT DATA { ex:a ex:b ex:c }', 'not-a-select'],
    ['a value that is not given', cap, 'unbound-value'],
    ['a fault in its writing', 'SELECT ?subject {', 'engine-failed'],
  ])('has %s, and the error names the rule', async (_, text, name) => {
    const said = await refusal(text);

    expect(said.split(':', 1)).toStrictEqual([name]);
    expect(said).toContain(CAP);
  });
});
