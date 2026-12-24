import { blankNode, literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { ObjectTerm, Quad } from '@oaknational/graph-core/term';
import { describe, expect, it } from 'vitest';

import { check } from './check.js';
import { ex, turtle } from './test-helpers/turtle.js';

const SEED = 20_261_223;
const GRAPHS = 60;
const XSD = 'http://www.w3.org/2001/XMLSchema#';
const FIELDS = ['title', 'serves', 'closed', 'state'];

const typed = (value: string, type: string): ObjectTerm => literal(value, namedNode(XSD + type));

/** Values of every kind that a field of a file may come to have. */
const ODD: readonly ObjectTerm[] = [
  typed('2026', 'integer'),
  typed('-3', 'integer'),
  typed('1.5', 'decimal'),
  typed('1e400', 'double'),
  typed('true', 'boolean'),
  typed('done', 'integer'),
  typed('2026-02-30', 'date'),
  typed('2026-12-23T10:00:00Z', 'dateTime'),
  ...[
    '',
    ' ',
    'a"b\'c',
    'a\\b',
    'a\nb\tc',
    '<b>',
    'plan[1].md',
    '50%',
    '種',
    '\u0001',
    '\u{1f331}',
  ].map((text) => literal(text)),
  literal('a'.repeat(5000)),
  literal('graine', 'fr'),
  blankNode('empty-part'),
  blankNode('part'),
  namedNode(ex('a%20b')),
  namedNode(ex('種')),
  namedNode('pkg:npm/yaml'),
  namedNode('http://www.w3.org/1999/02/22-rdf-syntax-ns#nil'),
  namedNode(ex('odd')),
];

/** The same numbers in every run: each is below `limit`. */
function numbersFrom(seed: number): (limit: number) => number {
  let last = seed;
  return (limit) => {
    last = (last * 48_271) % 2_147_483_647;
    return last % limit;
  };
}

/** The rules are written with no thought for odd values, as their authors may do. */
const shapes = turtle(
  `rule:title sh:targetClass ex:Plan ; sh:path ex:title ; sh:minCount 1 ; sh:message "a title" .
  ${FIELDS.map(
    (field) => `
    rule:to-${field} sh:targetObjectsOf ex:${field} ; sh:property rule:in-${field} ;
      sh:nodeKind sh:IRI ; sh:message "to" .
    rule:in-${field} sh:path ex:title ; sh:maxCount 0 ; sh:message "in" .
    rule:is-${field} sh:targetSubjectsOf ex:${field} ; sh:path ex:${field} ; sh:maxCount 1 ;
      sh:pattern "^[a-z]+$" ; sh:minInclusive 5 ; sh:maxInclusive "2026-01-01"^^xsd:date ;
      sh:datatype xsd:dateTime ; sh:class ex:Plan ; sh:in ( ex:done 3 ) ; sh:message "is" .`,
  ).join('')}`,
);
const ruleQueries = FIELDS.flatMap((field) => {
  const start = `PREFIX sh: <http://www.w3.org/ns/shacl#> SELECT ?subject`;
  const severity = '(sh:Violation AS ?severity)';
  return [
    `${start} ${severity} (CONCAT("Mend ", ?v) AS ?message) { ?subject <${ex(field)}> ?v }`,
    `${start} ${severity} ("m" AS ?message) { ?s <${ex(field)}> ?subject }`,
    `${start} ?severity ("m" AS ?message) { ?subject <${ex(field)}> ?severity }`,
  ].map((text, index) => ({ rule: ex(`rules/${field}-${index}`), text }));
});

function oddGraph(next: (limit: number) => number): readonly Quad[] {
  return Array.from({ length: 5 }, () =>
    quad(
      namedNode(ex('odd')),
      namedNode(ex(FIELDS[next(FIELDS.length)] ?? 'title')),
      ODD[next(ODD.length)] ?? blankNode('part'),
    ),
  );
}

describe('check, on data with odd values', () => {
  it('always comes to its end, and still gives the ordinary fault', async () => {
    const next = numbersFrom(SEED);
    const ordinary = turtle('ex:untitled a ex:Plan . ex:odd a ex:Plan . _:part ex:title "x" .');
    const outcomes = new Set<string>();

    for (let graph = 0; graph < GRAPHS; graph += 1) {
      const data = [...ordinary, ...oddGraph(next)];
      const result = await check({ data, shapes, ruleQueries, values: {} });
      outcomes.add(
        result.ok
          ? `the fault is there: ${String(result.value.some(({ subject, rule }) => subject.value === ex('untitled') && rule === ex('rules/title')))}`
          : `${result.error.name}: ${result.error.message}`,
      );
    }

    expect([...outcomes]).toStrictEqual(['the fault is there: true']);
  }, 30_000);
});
