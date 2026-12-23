import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { checkShapes } from './test-helpers/check-shapes.js';
import { turtle } from './test-helpers/turtle.js';

const plan = turtle('ex:a a ex:Plan .');
const PLAN_RULE = 'rule:x a sh:NodeShape ; sh:targetClass ex:Plan ; sh:message "x"';

/** The name of the error that `check` gives for these shapes, with what it says. */
async function refusal(shapes: string): Promise<string> {
  const result = await checkShapes({ data: plan, shapes: turtle(shapes) });
  return result.ok ? 'accepted' : `${result.error.name}: ${result.error.message}`;
}

describe('the shapes that the engine would accept and not check', () => {
  it.each([
    ['on a rule', `${PLAN_RULE} ; sh:sparql [ sh:select "SELECT $this {}" ] .`],
    ['deep inside one', `${PLAN_RULE} ; sh:not [ sh:sparql [ sh:select "SELECT $this {}" ] ] .`],
  ])('refuses sh:sparql %s, and asks for a rule query', async (_, shapes) => {
    expect(await refusal(shapes)).toMatch(/^sparql-in-shape: .*rule query/u);
  });

  it('refuses sh:target, and names the targets to write instead', async () => {
    const shapes = 'rule:x a sh:NodeShape ; sh:target ex:t ; sh:message "x" ; sh:nodeKind sh:IRI .';

    expect(await refusal(shapes)).toMatch(/^target-in-shape: .*\/rules\/x .*sh:targetClass/u);
  });

  it.each([
    ['a term that SHACL Core does not have', `${PLAN_RULE} ; sh:nodeKnd sh:IRI .`, 'nodeKnd'],
    [
      'a rule that nothing gives a node to check',
      'rule:x a sh:NodeShape ; sh:message "x" ; sh:nodeKind sh:IRI .',
      'sh:targetClass',
    ],
    [
      'sh:and beside a path',
      `${PLAN_RULE} ; sh:property rule:y .
       rule:y sh:path ex:serves ; sh:message "y" ; sh:and ( [ sh:path ex:name ; sh:minCount 1 ] ) .`,
      'sh:node',
    ],
    [
      'a qualified shape with no count',
      `${PLAN_RULE} ; sh:property rule:y .
       rule:y sh:path ex:serves ; sh:message "y" ; sh:qualifiedValueShape [ sh:nodeKind sh:IRI ] .`,
      'sh:qualifiedMinCount',
    ],
    ['a yes or no in another spelling', `${PLAN_RULE} ; sh:closed "1"^^xsd:boolean .`, 'true'],
    [
      'a property with no path',
      `${PLAN_RULE} ; sh:not [ sh:property [ sh:class ex:C ] ] .`,
      'path',
    ],
    [
      'a property with two paths',
      `${PLAN_RULE} ; sh:not [ sh:property [ sh:path ex:p , ex:q ; sh:class ex:C ] ] .`,
      'path',
    ],
  ])('refuses %s, and says what to change', async (_, shapes, advice) => {
    const said = await refusal(shapes);

    expect(said).toMatch(/^unchecked-shape: /u);
    expect(said).toContain(advice);
  });

  it('accepts terms that describe a shape and check nothing', async () => {
    const shapes = turtle(`
      ${PLAN_RULE} ; sh:name "x" ; sh:description "a plan" ; sh:order 1 ; sh:group ex:g ;
        sh:closed false .
    `);

    expect(await checkShapes({ data: plan, shapes })).toStrictEqual(ok([]));
  });
});
