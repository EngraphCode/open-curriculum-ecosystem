import type { Quad } from '@oaknational/graph-core/term';
import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { checkShapes } from './test-helpers/check-shapes.js';
import { ex, turtle } from './test-helpers/turtle.js';

const plan = turtle('ex:a a ex:Plan .');

/** The name of the error that `check` gives for these shapes, with what it says. */
async function refusal(shapes: readonly Quad[]): Promise<string> {
  const result = await checkShapes({ data: plan, shapes });
  return result.ok ? 'accepted' : `${result.error.name}: ${result.error.message}`;
}

describe('the shapes that check refuses, whatever the data', () => {
  it.each([
    [
      'with a target',
      '[] a sh:NodeShape ; sh:targetClass ex:None ; sh:message "said" ; sh:nodeKind sh:IRI .',
    ],
    [
      'that is reached through sh:property, at any depth',
      `rule:top a sh:NodeShape ; sh:targetClass ex:None ; sh:message "top" ; sh:property rule:next .
       rule:next sh:path ex:serves ; sh:message "next" ;
         sh:property [ sh:path ex:name ; sh:minCount 1 ; sh:message "said" ] .`,
    ],
  ])('refuses a shape with no address %s, and quotes it', async (_, shapes) => {
    expect(await refusal(turtle(shapes))).toMatch(/^unnamed-rule: .*"said"/u);
  });

  it.each([
    ['no message', ''],
    ['two messages', 'sh:message "one", "two" ;'],
  ])('refuses a rule with %s, and names it', async (_, message) => {
    const shapes = turtle(
      `rule:x a sh:NodeShape ; ${message} sh:targetClass ex:None ; sh:nodeKind sh:IRI .`,
    );

    expect(await refusal(shapes)).toMatch(/^no-message: .*\/rules\/x /u);
  });

  it.each([['sh:Info'], ['ex:Grave'], ['sh:Warning , sh:Violation']])(
    'refuses a rule of severity %s, and names it',
    async (severity) => {
      const shapes = turtle(`
        rule:x a sh:NodeShape ; sh:targetClass ex:None ; sh:message "x" ; sh:nodeKind sh:IRI ;
          sh:severity ${severity} .
      `);

      expect(await refusal(shapes)).toMatch(/^unknown-severity: .*\/rules\/x /u);
    },
  );

  it('says where the shape with no address is', async () => {
    const shapes = turtle(`
      rule:top sh:targetClass ex:None ; sh:property [ sh:path ex:name ; sh:minCount 1 ] .
    `);

    expect(await refusal(shapes)).toMatch(
      /^unnamed-rule: .*\/name .*\/rules\/top .*nothing names/u,
    );
  });

  it('asks for no message where a shape only holds the shapes of its properties', async () => {
    const shapes = turtle(`
      rule:top sh:targetClass ex:Plan ; sh:property rule:name .
      rule:name sh:path ex:name ; sh:minCount 1 ; sh:message "a plan has a name" .
    `);

    expect(await checkShapes({ data: plan, shapes })).toMatchObject(
      ok([{ rule: ex('rules/name'), message: 'a plan has a name' }]),
    );
  });

  it('asks such a shape for an address all the same', async () => {
    const shapes = turtle(`
      [] sh:targetClass ex:Plan ; sh:property rule:name .
      rule:name sh:path ex:name ; sh:minCount 1 ; sh:message "a plan has a name" .
    `);

    expect(await refusal(shapes)).toMatch(/^unnamed-rule: /u);
  });

  it('accepts a shape with no address and no message inside another', async () => {
    const shapes = turtle(`
      rule:x a sh:NodeShape ; sh:targetClass ex:Plan ; sh:message "x" ;
        sh:node [ sh:nodeKind sh:IRI ] ;
        sh:not [ sh:nodeKind sh:Literal ] ;
        sh:or ( [ sh:nodeKind sh:Literal ] [ sh:property [ sh:path ex:name ; sh:maxCount 1 ] ] ) ;
        sh:and ( [ sh:nodeKind sh:IRI ] ) ;
        sh:xone ( [ sh:nodeKind sh:IRI ] ) ;
        sh:property rule:served .
      rule:served sh:path [ sh:inversePath ex:serves ] ; sh:message "served" ;
        sh:qualifiedValueShape [ sh:nodeKind sh:IRI ] ; sh:qualifiedMaxCount 1 .
    `);

    expect(await checkShapes({ data: plan, shapes })).toStrictEqual(ok([]));
  });

  it('takes a shape that is also a class as a rule on the members of the class', async () => {
    const shapes = turtle(`
      ex:Plan a sh:NodeShape , rdfs:Class ; sh:message "a plan is text" ; sh:nodeKind sh:Literal .
    `);

    expect(await checkShapes({ data: plan, shapes })).toMatchObject(ok([{ rule: ex('Plan') }]));
  });
});
