import {
  blankNode,
  literal,
  namedNode,
  quad,
  tripleTerm,
} from '@oaknational/graph-core/data-factory';
import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { checkShapes } from './test-helpers/check-shapes.js';
import { ex, turtle } from './test-helpers/turtle.js';

const plan = turtle('ex:a a ex:Plan .');

describe('check, with shapes', () => {
  it('gives each fault with its rule, severity, subject, message, path and value', async () => {
    const shapes = turtle(`
      rule:plan a sh:NodeShape ; sh:targetClass ex:Plan ; sh:message "a plan is well formed" ;
        sh:property rule:one-state , rule:known-state .
      rule:one-state sh:path ex:state ; sh:maxCount 1 ; sh:message "a plan has one state" .
      rule:known-state sh:path ex:state ; sh:in ( ex:live ex:done ) ; sh:severity sh:Warning ;
        sh:message "the state is on the list" .
    `);

    const result = await checkShapes({
      data: turtle('ex:a a ex:Plan ; ex:state ex:live , ex:lost .'),
      shapes,
    });

    expect(result).toStrictEqual(
      ok([
        {
          rule: ex('rules/one-state'),
          severity: 'error',
          subject: namedNode(ex('a')),
          message: 'a plan has one state',
          path: ex('state'),
        },
        {
          rule: ex('rules/known-state'),
          severity: 'warning',
          subject: namedNode(ex('a')),
          message: 'the state is on the list',
          path: ex('state'),
          value: namedNode(ex('lost')),
        },
      ]),
    );
  });

  it('finds nothing in a graph that keeps the rules', async () => {
    const shapes = turtle(`
      rule:state a sh:NodeShape ; sh:targetClass ex:Plan ; sh:message "a plan is an address" ;
        sh:nodeKind sh:IRI .
    `);

    expect(await checkShapes({ data: plan, shapes })).toStrictEqual(ok([]));
  });

  it('finds every one of many faults that meet at one node', async () => {
    const plans = Array.from({ length: 120 }, (_, index) => ex(`plan-${index}`));
    const data = plans.flatMap((address) => turtle(`<${address}> a ex:Plan ; ex:serves ex:hub .`));
    const shapes = turtle(`
      rule:plan a sh:NodeShape ; sh:targetClass ex:Plan ; sh:message "a plan" ;
        sh:property rule:parent-has-name .
      rule:parent-has-name sh:path ex:serves ; sh:message "what a plan serves has a name" ;
        sh:node [ sh:property [ sh:path ex:name ; sh:minCount 1 ] ] .
    `);

    const result = await checkShapes({ data, shapes });

    expect(result.ok && result.value.map((finding) => finding.subject.value)).toStrictEqual(plans);
  });

  it('keeps the message of the rule where the engine has one of its own', async () => {
    const shapes = turtle(`
      rule:one-parent a sh:NodeShape ; sh:targetClass ex:Plan ;
        sh:message "a plan has one parent, or restores one" ;
        sh:xone ( [ sh:path ex:serves ; sh:minCount 1 ] [ sh:path ex:restores ; sh:minCount 1 ] ) .
    `);

    const result = await checkShapes({ data: plan, shapes });

    expect(result).toMatchObject(
      ok([{ rule: ex('rules/one-parent'), message: 'a plan has one parent, or restores one' }]),
    );
  });

  it('leaves out the path where it is not a single address', async () => {
    const shapes = turtle(`
      rule:served a sh:PropertyShape ; sh:targetClass ex:Plan ; sh:message "a plan is served" ;
        sh:path [ sh:inversePath ex:serves ] ; sh:minCount 1 .
    `);

    expect(await checkShapes({ data: plan, shapes })).toStrictEqual(
      ok([
        {
          rule: ex('rules/served'),
          severity: 'error',
          subject: namedNode(ex('a')),
          message: 'a plan is served',
        },
      ]),
    );
  });

  it('lists a fault once where two parts of one shape find it', async () => {
    const shapes = turtle(`
      rule:size a sh:PropertyShape ; sh:targetClass ex:Plan ; sh:message "a size is 1 or 2" ;
        sh:path ex:size ; sh:datatype xsd:integer ; sh:in ( 1 2 ) .
    `);
    const data = turtle('ex:a a ex:Plan ; ex:size "big"@en .');

    expect(await checkShapes({ data, shapes })).toStrictEqual(
      ok([
        {
          rule: ex('rules/size'),
          severity: 'error',
          subject: namedNode(ex('a')),
          message: 'a size is 1 or 2',
          path: ex('size'),
          value: literal('big', 'en'),
        },
      ]),
    );
  });

  it('judges nothing that stands in a graph of its own', async () => {
    const type = namedNode('http://www.w3.org/1999/02/22-rdf-syntax-ns#type');
    const data = [
      quad(namedNode(ex('a')), type, namedNode(ex('Plan')), namedNode(ex('past'))),
      quad(blankNode('b'), namedNode(ex('name')), literal('B'), namedNode(ex('past'))),
      quad(blankNode('b'), type, namedNode(ex('Plan'))),
    ];
    const shapes = turtle(`
      rule:name a sh:PropertyShape ; sh:targetClass ex:Plan ; sh:message "a plan has a name" ;
        sh:path ex:name ; sh:minCount 1 .
    `);

    const result = await checkShapes({ data, shapes });

    expect(result).toMatchObject(ok([{ subject: blankNode('b') }]));
  });

  it('gives a text and a number as the subject, beside the other faults', async () => {
    const data = turtle('ex:a ex:serves 12 , "x"@en , ex:x , _:part .');
    const shapes = turtle(`
      rule:served a sh:NodeShape ; sh:targetObjectsOf ex:serves ;
        sh:message "what is served is a plan" ; sh:class ex:Plan .
    `);

    const result = await checkShapes({ data, shapes });

    expect(result.ok && result.value.map(({ subject }) => subject)).toStrictEqual([
      literal('12', namedNode('http://www.w3.org/2001/XMLSchema#integer')),
      literal('x', 'en'),
      namedNode(ex('x')),
      data[3]?.object,
    ]);
  });

  it('gives a text as the subject of a property within a property', async () => {
    const data = turtle('ex:a a ex:Plan ; ex:closed "done" . ex:b a ex:Plan ; ex:closed ex:x .');
    const shapes = turtle(`
      rule:plan a sh:NodeShape ; sh:targetClass ex:Plan ; sh:property rule:closed .
      rule:closed sh:path ex:closed ; sh:property rule:date .
      rule:date sh:path ex:date ; sh:minCount 1 ; sh:message "a closing has a date" .
    `);
    const fault = {
      rule: ex('rules/date'),
      severity: 'error',
      message: 'a closing has a date',
      path: ex('date'),
    };

    expect(await checkShapes({ data, shapes })).toStrictEqual(
      ok([
        { ...fault, subject: literal('done') },
        { ...fault, subject: namedNode(ex('x')) },
      ]),
    );
  });

  it.each([
    ['of itself', 'ex:Plan rdfs:subClassOf ex:Plan .'],
    ['of a class below it', 'ex:Plan rdfs:subClassOf ex:B . ex:B rdfs:subClassOf ex:Plan .'],
  ])('names a class that is a subclass %s', async (_, classes) => {
    const shapes = turtle(`
      rule:x a sh:NodeShape ; sh:targetClass ex:Plan ; sh:message "x" ; sh:nodeKind sh:IRI .
    `);

    const result = await checkShapes({ data: turtle(`ex:a a ex:Plan . ${classes}`), shapes });

    expect(result).toMatchObject({ ok: false, error: { name: 'engine-failed' } });
    expect(!result.ok && result.error.message).toMatch(/\/Plan .*subclass of itself/u);
  });

  it('gives an error, and no silent pass, for a list too long for the engine', async () => {
    const shapes = turtle(`
      rule:theme a sh:PropertyShape ; sh:targetClass ex:Plan ; sh:message "a theme" ;
        sh:path ( ex:themes [ sh:zeroOrMorePath rdf:rest ] rdf:first ) ; sh:nodeKind sh:IRI .
    `);
    const data = turtle(`ex:a a ex:Plan ; ex:themes ( ${'ex:x '.repeat(10_000)} ) .`);

    const result = await checkShapes({ data, shapes });

    expect(result).toMatchObject({ ok: false, error: { name: 'engine-failed' } });
    expect(!result.ok && result.error.message).toContain('list with very many members');
    expect(!result.ok && result.error.cause).toBeInstanceOf(Error);
  });

  const node = namedNode(ex('a'));
  const directed = { ...literal('x', 'ar'), direction: 'rtl' as const };

  it.each([
    ['as a value', quad(node, node, directed)],
    [
      'in a statement that has an id',
      quad(
        node,
        namedNode('http://www.w3.org/1999/02/22-rdf-syntax-ns#reifies'),
        tripleTerm(node, node, directed),
      ),
    ],
  ])('refuses a text with a base direction %s', async (_, statement) => {
    const result = await checkShapes({ data: [statement], shapes: [] });

    expect(result).toMatchObject({ ok: false, error: { name: 'bad-term' } });
    expect(!result.ok && result.error.message).toContain('base direction');
  });
});
