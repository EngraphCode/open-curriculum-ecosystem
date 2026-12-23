import { describe, expect, it } from 'vitest';

import { checkShapes } from './test-helpers/check-shapes.js';
import { ex, turtle } from './test-helpers/turtle.js';

/** The rules that a graph breaks, or the error. */
async function broken(data: string, shapes: string): Promise<readonly string[]> {
  const result = await checkShapes({ data: turtle(data), shapes: turtle(shapes) });
  return result.ok
    ? result.value.map(({ subject }) => subject.value)
    : [`${result.error.name}: ${result.error.message}`];
}

/** A rule that what a path leads to is one of three plans. */
function known(path: string): string {
  return `rule:known sh:targetClass ex:Plan ; sh:message "known" ; sh:path ( ${path} ) ;
    sh:in ( ex:a ex:b ex:c ) .`;
}

/** A rule that what a plan is at matches a pattern. */
function starts(pattern: string): string {
  return `rule:p sh:targetClass ex:Plan ; sh:message "p" ; sh:path ex:at ; sh:pattern "${pattern}" .`;
}

describe('a path through the members of a list', () => {
  const EDGE = 'ex:hasEdge [ sh:zeroOrMorePath rdf:rest ] rdf:first';
  const STAGE = 'ex:stages [ sh:zeroOrMorePath rdf:rest ] rdf:first';
  it.each([
    ['every member', 'ex:plan a ex:Plan ; ex:hasEdge ( ex:a ex:b ) .', []],
    ['not the second', 'ex:plan a ex:Plan ; ex:hasEdge ( ex:a ex:z ) .', [ex('plan')]],
  ])('checks each member where the rule is kept by %s', async (_, data, subjects) => {
    expect(await broken(data, known(EDGE))).toStrictEqual(subjects);
  });

  it.each([
    ['every member', 'ex:plan a ex:Plan ; ex:stages ( ( ex:a ex:b ) ( ex:c ) ) .', []],
    [
      'not the second of the second',
      'ex:plan a ex:Plan ; ex:stages ( ( ex:a ) ( ex:b ex:z ) ) .',
      [ex('plan')],
    ],
  ])('checks a list of lists where the rule is kept by %s', async (_, data, subjects) => {
    const path = `${STAGE} [ sh:zeroOrMorePath rdf:rest ] rdf:first`;

    expect(await broken(data, known(path))).toStrictEqual(subjects);
  });
});

describe('sh:pattern', () => {
  it.each([
    ['an address that starts so', 'ex:here', '^https://example.test/', []],
    ['an address that does not', '<urn:x>', '^https://example.test/', [ex('plan')]],
    ['a text', '"a plan"', '^a', []],
    ['a text, in the middle, without a ^', '"not a plan"', 'a plan', []],
    ['a text in other letters', '"A plan"', '^a', [ex('plan')]],
    ['a node with no address, which never matches', '[]', '.*', [ex('plan')]],
  ])('matches %s', async (_, value, pattern, subjects) => {
    expect(await broken(`ex:plan a ex:Plan ; ex:at ${value} .`, starts(pattern))).toStrictEqual(
      subjects,
    );
  });
});

describe('each constraint', () => {
  it.each([
    ['sh:targetNode ex:n ; sh:path ex:size ; sh:minCount 3'],
    ['sh:targetSubjectsOf ex:size ; sh:path ex:size ; sh:maxCount 1'],
    ['sh:targetObjectsOf ex:to ; sh:path ex:size ; sh:hasValue 3'],
    ['sh:targetNode ex:n ; sh:in ( ex:m "n" )'],
    ['sh:targetNode ex:n ; sh:class ex:C'],
    ['sh:targetNode ex:n ; sh:path ex:size ; sh:datatype xsd:string'],
    ['sh:targetNode ex:n ; sh:nodeKind sh:BlankNodeOrLiteral'],
    ['sh:targetNode ex:n ; sh:path ex:size ; sh:minInclusive 2'],
    ['sh:targetNode ex:n ; sh:path ex:size ; sh:maxInclusive 1'],
    ['sh:targetNode ex:n ; sh:closed true ; sh:ignoredProperties ( ex:to )'],
    ['sh:targetNode ex:n ; sh:path [ sh:inversePath ex:to ] ; sh:minCount 2'],
    ['sh:targetNode ex:n ; sh:not [ sh:nodeKind sh:IRI ]'],
    ['sh:targetNode ex:n ; sh:or ( [ sh:class ex:C ] [ sh:class ex:D ] )'],
    ['sh:targetNode ex:n ; sh:xone ( [ sh:nodeKind sh:IRI ] [ sh:nodeKind sh:IRI ] )'],
    ['sh:targetNode ex:n ; sh:and ( [ sh:path ex:size ; sh:minCount 1 ] [ sh:class ex:C ] )'],
    [
      'sh:targetNode ex:n ; sh:path ex:to ; sh:node [ sh:and ( [ sh:path ex:p ; sh:minCount 1 ] ) ]',
    ],
    [
      `sh:targetNode ex:n ; sh:path ex:size ; sh:qualifiedMinCount 1 ;
         sh:qualifiedValueShape [ sh:nodeKind sh:IRI ]`,
    ],
    [
      `sh:targetNode ex:n ; sh:path ex:size ; sh:qualifiedMaxCount 1 ;
         sh:qualifiedValueShape [ sh:nodeKind sh:Literal ]`,
    ],
  ])('finds the fault: %s', async (shape) => {
    const found = await broken(
      'ex:n ex:size 1 , 2 ; ex:to ex:n .',
      `rule:x sh:message "x" ; ${shape} .`,
    );

    expect(new Set(found)).toStrictEqual(new Set([ex('n')]));
  });
});
