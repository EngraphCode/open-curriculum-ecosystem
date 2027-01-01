/**
 * A list whose cells have addresses is the same list in RDF as one whose cells have none.
 */

import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { checkShapes } from './test-helpers/check-shapes.js';
import { ex, turtle } from './test-helpers/turtle.js';

/** Two shapes for a rule to list. */
const LISTED = `rule:named sh:path ex:name ; sh:minCount 1 . rule:titled sh:path ex:title ; sh:minCount 1 .`;

/** What a check says of a plan, by a rule that holds a list. */
function judge(list: string, rule: string, plan: string): ReturnType<typeof checkShapes> {
  const shapes = turtle(`
    rule:x sh:targetClass ex:Plan ; sh:message "x" ; ${rule} ${list}
    ${list.includes('rule:named') ? LISTED : ''}`);
  return checkShapes({ data: turtle(`ex:a a ex:Plan ${plan} .`), shapes });
}

describe('a list whose cells have addresses', () => {
  it.each([
    [
      'sh:in',
      'sh:path ex:state ; sh:in',
      'ex:live ex:done',
      '; ex:state ex:done',
      '; ex:state ex:x',
    ],
    ['sh:or', 'sh:or', 'rule:named rule:titled', '; ex:title "t"', ''],
    ['sh:and', 'sh:and', 'rule:named rule:titled', '; ex:name "n" ; ex:title "t"', '; ex:name "n"'],
    [
      'sh:xone',
      'sh:xone',
      'rule:named rule:titled',
      '; ex:title "t"',
      '; ex:name "n" ; ex:title "t"',
    ],
    [
      'sh:ignoredProperties',
      'sh:closed true ; sh:ignoredProperties',
      'rdf:type ex:name',
      '; ex:name "n"',
      '; ex:title "t"',
    ],
    [
      'sh:path',
      'sh:minCount 1 ; sh:path',
      'ex:part ex:name',
      '; ex:part [ ex:name "n" ]',
      '; ex:part []',
    ],
  ])('is read in %s as one whose cells have none', async (_, rule, members, right, wrong) => {
    const [first, second] = members.split(' ');
    const plain = `( ${members} ) .`;
    const named = `ex:l1 . ex:l1 rdf:first ${first} ~ ex:id1 ; rdf:rest ex:l2 ~ ex:id2 .
      ex:l2 a rdf:List ; rdf:first ${second} ; rdf:rest () .`;
    const half = `ex:l1 . ex:l1 rdf:first ${first} ; rdf:rest ( ${second} ) .`;
    const found = await judge(plain, rule, wrong);

    expect(found).toMatchObject(ok([{ rule: ex('rules/x') }]));
    for (const list of [named, half]) {
      expect(await judge(list, rule, right)).toStrictEqual(ok([]));
      expect(await judge(list, rule, wrong)).toStrictEqual(found);
    }
  });
});
