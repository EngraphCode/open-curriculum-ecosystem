/**
 * A statement that has an id of its own, from Turtle through both engines and back.
 */

import { literal, namedNode, tripleTerm } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { check } from './check.js';
import { withGraph } from './open-graph.js';
import { select } from './select.js';
import { checkShapes } from './test-helpers/check-shapes.js';
import { ex, turtle } from './test-helpers/turtle.js';

const node = (name: string) => namedNode(ex(name));
const titleOf = (plan: string, title: string) =>
  tripleTerm(node(plan), node('title'), literal(title));

/** The rows of a query, each as a plain object. */
function ask(data: readonly Quad[], query: string): unknown {
  const text = `PREFIX ex: <${ex('')}> PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> ${query}`;
  const rows = withGraph(data, (graph) => select(graph, text, {}));
  return rows.ok ? rows.value.map((row) => Object.fromEntries(row)) : rows;
}

describe('a query of statements that have ids', () => {
  const PLAIN = 'ex:a a ex:Plan ; ex:title "A" .';
  const WITH_IDS = 'ex:a a ex:Plan ~ ex:id1 ; ex:title "A" ~ ex:id2 .';

  it('finds a statement by its id, in its parts and whole', () => {
    const data = turtle(WITH_IDS);

    expect(ask(data, 'SELECT ?s ?p ?o { ex:id2 rdf:reifies <<( ?s ?p ?o )>> }')).toStrictEqual([
      { s: node('a'), p: node('title'), o: literal('A') },
    ]);
    expect(ask(data, 'SELECT ?it { ex:id2 rdf:reifies ?it }')).toStrictEqual([
      { it: titleOf('a', 'A') },
    ]);
  });

  it('finds the plain statements as it does where none has an id', () => {
    const query = 'SELECT ?p ?o { ex:a ?p ?o } ORDER BY ?p';

    expect(ask(turtle(PLAIN), query)).toHaveLength(2);
    expect(ask(turtle(WITH_IDS), query)).toStrictEqual(ask(turtle(PLAIN), query));
  });

  it('finds both ids of a statement that has two', () => {
    const data = turtle('ex:a ex:title "A" ~ ex:id1 ~ ex:id2 . ex:b ex:title "B" ~ ex:id3 .');
    const query = `SELECT ?s (COUNT(?id) AS ?ids) { ?id rdf:reifies <<( ?s ?p ?o )>> }
      GROUP BY ?s ?p ?o HAVING (COUNT(?id) > 1)`;

    expect(ask(data, query)).toStrictEqual([
      { s: node('a'), ids: literal('2', namedNode('http://www.w3.org/2001/XMLSchema#integer')) },
    ]);
  });

  it('finds the one statement with no id, inside a node with no address', () => {
    const data = turtle('ex:a ex:part [ ex:title "A" ~ ex:id1 ; ex:size "small" ] ~ ex:id2 .');
    const query = `SELECT ?p ?o { ?s ?p ?o FILTER(?p != rdf:reifies)
      FILTER NOT EXISTS { ?id rdf:reifies <<( ?s ?p ?o )>> } }`;

    expect(ask(data, query)).toStrictEqual([{ p: node('size'), o: literal('small') }]);
  });

  it('gives back a statement about a statement about a statement', () => {
    const data = turtle('ex:a ex:says <<( ex:b ex:says <<( ex:c ex:title "C" )>> )>> .');

    expect(ask(data, 'SELECT ?it { ex:a ex:says ?it }')).toStrictEqual([
      { it: tripleTerm(node('b'), node('says'), titleOf('c', 'C')) },
    ]);
  });
});

describe('a check of statements that have ids', () => {
  const SHAPE = `
    rule:plan a sh:NodeShape ; sh:targetClass ex:Plan ; sh:message "a closed plan" ;
      sh:closed true ; sh:ignoredProperties ( rdf:type ex:title ) .`;

  it('passes a right node under a closed shape, and refuses a wrong one', async () => {
    const shapes = turtle(SHAPE);
    const right = turtle('ex:a a ex:Plan ~ ex:id1 ; ex:title "A" ~ ex:id2 .');
    const wrong = turtle('ex:b a ex:Plan ~ ex:id3 ; ex:titel "B" ~ ex:id4 .');

    expect(await checkShapes({ data: right, shapes })).toStrictEqual(ok([]));
    expect(await checkShapes({ data: [...right, ...wrong], shapes })).toMatchObject(
      ok([{ rule: ex('rules/plan'), subject: node('b'), path: ex('titel') }]),
    );
  });

  it('takes shapes whose own statements have ids', async () => {
    const shapes = turtle(SHAPE.replace('"a closed plan"', '"a closed plan" ~ ex:id1'));
    const data = turtle('ex:b a ex:Plan ; ex:titel "B" .');

    expect(await checkShapes({ data, shapes })).toMatchObject(
      ok([{ message: 'a closed plan', subject: node('b') }]),
    );
  });

  it('finds an id of two statements, and names a whole statement as the value of a finding', async () => {
    const shapes = turtle(`
      rule:id a sh:NodeShape ; sh:targetSubjectsOf rdf:reifies ; sh:property rule:one , rule:odd .
      rule:one sh:path rdf:reifies ; sh:message "one statement" ; sh:maxCount 1 .
      rule:odd sh:path rdf:reifies ; sh:message "a member of a class" ; sh:class ex:None .`);
    const right = turtle('ex:a ex:title "A" ~ ex:id1 .');
    const wrong = turtle('ex:a ex:title "A" ~ ex:id1 . ex:b ex:title "B" ~ ex:id1 .');
    const odd = { rule: ex('rules/odd'), subject: node('id1') };

    expect(await checkShapes({ data: right, shapes })).toMatchObject(
      ok([{ ...odd, value: titleOf('a', 'A') }]),
    );
    expect(await checkShapes({ data: wrong, shapes })).toMatchObject(
      ok([
        { rule: ex('rules/one'), subject: node('id1') },
        { ...odd, value: titleOf('a', 'A') },
        { ...odd, value: titleOf('b', 'B') },
      ]),
    );
  });

  it('refuses a whole statement in a field, which sh:nodeKind would pass', async () => {
    const shapes = turtle(`
      rule:part a sh:PropertyShape ; sh:targetSubjectsOf ex:part ; sh:path ex:part ;
        sh:message "a node" ; sh:nodeKind sh:IRI .`);
    const data = turtle('ex:a ex:part <<( ex:b ex:title "B" )>> .');
    const result = await checkShapes({ data, shapes });

    expect(result).toMatchObject({ ok: false, error: { name: 'bad-term' } });
    expect(!result.ok && result.error.message).toContain(ex('part'));
  });

  it('gives a finding, and no error, for a rule query that has a statement as its subject', async () => {
    const text = `SELECT ?subject ?severity ?message {
      ?id <http://www.w3.org/1999/02/22-rdf-syntax-ns#reifies> ?subject
      BIND(<http://www.w3.org/ns/shacl#Warning> AS ?severity) BIND("odd" AS ?message) }`;
    const found = await check({
      data: turtle('ex:a ex:title "A" ~ ex:id1 .'),
      shapes: [],
      ruleQueries: [{ rule: ex('rules/odd'), text }],
      values: {},
    });

    expect(found).toMatchObject(
      ok([{ rule: ex('rules/odd'), subject: node('rules/odd'), notFilled: true }]),
    );
    expect(found.ok && found.value[0]?.message).toContain(`${ex('title')} on ${ex('a')}`);
  });
});
