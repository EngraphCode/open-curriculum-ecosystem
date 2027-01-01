import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { checkShapes } from './test-helpers/check-shapes.js';
import { turtle } from './test-helpers/turtle.js';

const plan = turtle('ex:a a ex:Plan .');
const TARGETED = 'rule:x sh:targetClass ex:Plan ; sh:message "x"';
const NODE_RULE = `${TARGETED} ; a sh:NodeShape ; sh:class ex:Plan`;
const NAME_RULE = `${TARGETED} ; sh:path ex:name`;

/** The name of the error that `check` gives for these shapes, with what it says. */
async function refusal(shapes: string): Promise<string> {
  const result = await checkShapes({ data: plan, shapes: turtle(shapes) });
  return result.ok ? 'accepted' : `${result.error.name}: ${result.error.message}`;
}

describe('the shapes that the engine would accept and not check', () => {
  it.each([
    ['on a rule', `${NODE_RULE} ; sh:sparql [ sh:select "SELECT $this {}" ] .`],
    ['deep inside one', `${NODE_RULE} ; sh:not [ sh:sparql [ sh:select "SELECT $this {}" ] ] .`],
  ])('refuses sh:sparql %s, and asks for a rule query', async (_, shapes) => {
    expect(await refusal(shapes)).toMatch(/^sparql-in-shape: .*rule query/u);
  });

  it('refuses sh:target, and names the targets to write instead', async () => {
    const shapes = 'rule:x a sh:NodeShape ; sh:target ex:t ; sh:message "x" ; sh:nodeKind sh:IRI .';

    expect(await refusal(shapes)).toMatch(/^target-in-shape: .*\/rules\/x .*sh:targetClass/u);
  });

  it.each([
    ['sh:nodeKnd sh:IRI', 'not supported'],
    ['sh:deactivated true', 'not supported'],
    ['sh:pattern "a" ; sh:flags "i"', 'not supported'],
    ['sh:pattern "a" , "b"', 'more than one'],
    ['sh:pattern "(a"', 'regular expression'],
    ['sh:pattern "\\\\p{None}"', 'regular expression'],
    ['sh:pattern ex:a', 'regular expression'],
    ['sh:closed "true"', 'true or false'],
    ['sh:closed "1"^^xsd:boolean', 'true or false'],
    ['sh:pattern ""', 'regular expression'],
    ['sh:nodeKind "http://www.w3.org/ns/shacl#IRI"', 'sh:IRI'],
    ['sh:nodeKind sh:Iri', 'sh:IRI'],
    ['sh:maxInclusive "x"^^xsd:integer', 'number'],
    ['sh:maxInclusive "2026-13-01"^^xsd:date', 'date'],
    ['sh:minInclusive "2026-12-01 10:00"^^xsd:dateTime', 'date'],
    ['sh:targetClass "Plan"', 'address'],
    ['sh:class [ sh:nodeKind sh:IRI ]', 'address'],
    ['sh:hasValue []', 'address'],
    ['sh:maxInclusive "5"', 'number'],
    ['sh:ignoredProperties ( ex:p )', 'sh:closed'],
    ['sh:minCount 1', 'sh:path'],
  ])('refuses a rule with %s, and says what has to be there', async (use, advice) => {
    const said = await refusal(`${NODE_RULE} ; ${use} .`);

    expect(said).toMatch(/^unchecked-shape: .*\/rules\/x /u);
    expect(said).toContain(advice);
  });

  it.each([
    ['in sh:node', 'sh:node rule:typo'],
    ['in sh:not', 'sh:not rule:typo'],
    ['in sh:property', 'sh:property rule:typo'],
    ['in a list', 'sh:or ( [ sh:nodeKind sh:IRI ] rule:typo )'],
    ['as a text', 'sh:property "text"'],
    ['as a text in a list', 'sh:and ( "x" )'],
    ['that has no more than a message', 'sh:node [ sh:message "n" ]'],
    ['that has no more than a false', 'sh:node [ sh:closed false ]'],
  ])('refuses a shape that is not there: %s', async (_, use) => {
    expect(await refusal(`${NODE_RULE} ; ${use} .`)).toMatch(/^unchecked-shape: .*shape/u);
  });

  it.each([
    ['at once', 'sh:path ex:serves ; sh:property rule:x', ''],
    [
      'through another',
      'sh:path ex:serves ; sh:node rule:y',
      'rule:y sh:not [ sh:property rule:x ] .',
    ],
    ['through a list', 'sh:path ex:serves ; sh:or ( [ sh:nodeKind sh:IRI ] rule:x )', ''],
  ])('refuses a shape that leads back to itself %s', async (_, use, more) => {
    const said = await refusal(`${TARGETED} ; ${use} . ${more}`);

    expect(said).toMatch(/^unchecked-shape: .*\/rules\/x leads back to itself/u);
  });

  it('accepts a shape that two others lead to', async () => {
    const shapes = `${NODE_RULE} ; sh:node rule:y , [ sh:node rule:y ] . rule:y sh:nodeKind sh:IRI .`;

    expect(await refusal(shapes)).toBe('accepted');
  });

  it.each([
    ['no list', 'sh:and [ sh:nodeKind sh:IRI ] .'],
    ['an empty list', 'sh:and () .'],
    ['a list with no end', 'sh:in _:l . _:l rdf:first ex:a .'],
    ['a list with two ends', 'sh:in _:l . _:l rdf:first ex:a ; rdf:rest () , ( ex:b ) .'],
    ['a list that comes back to itself', 'sh:in _:l . _:l rdf:first ex:a ; rdf:rest _:l .'],
    ['an address that is no list', 'sh:in ex:l .'],
    ['a named list with no end', 'sh:in ex:l . ex:l rdf:first ex:a .'],
    ['a named list with two ends', 'sh:in ex:l . ex:l rdf:first ex:a ; rdf:rest () , ( ex:b ) .'],
    [
      'a named list with two at one place',
      'sh:in ex:l . ex:l rdf:first ex:a , ex:b ; rdf:rest () .',
    ],
    ['a named list that ends in a text', 'sh:in ex:l . ex:l rdf:first ex:a ; rdf:rest "end" .'],
    [
      'a named list that comes back to itself',
      'sh:in ex:l . ex:l rdf:first ex:a ; rdf:rest ex:l .',
    ],
  ])('refuses %s where a list has to be', async (_, use) => {
    expect(await refusal(`${NODE_RULE} ; ${use}`)).toMatch(/^unchecked-shape: .*list/u);
  });

  it.each([
    ['an empty list', '()'],
    ['a text', '"name"'],
    ['two steps at one place', '( [ sh:inversePath ex:p ; sh:zeroOrMorePath ex:q ] )'],
    ['a list taken backwards', '[ sh:inversePath () ]'],
    ['a step that goes nowhere', '[ sh:inversePath [] ]'],
    ['a step that is not supported', '( ex:p [ sh:zeroOrOnePath ex:q ] )'],
    ['sh:zeroOrMorePath outside a sequence', '[ sh:zeroOrMorePath ex:p ]'],
    ['a named list with no end', 'ex:l . ex:l rdf:first ex:name'],
    ['the rest of a named list', 'ex:l . ex:l rdf:rest ( ex:name )'],
    ['a named list inside another', '( ex:l ) . ex:l rdf:first ex:p ; rdf:rest ()'],
    ['a path that comes back to itself', '_:p . _:p sh:inversePath _:p'],
  ])('refuses %s as a path', async (_, path) => {
    const shapes = `${TARGETED} ; sh:minCount 1 ; sh:path ${path} .`;

    expect(await refusal(shapes)).toMatch(/^unchecked-shape: .*path/u);
  });

  it.each([
    ['two paths', `${NAME_RULE} , ex:title ; sh:minCount 1 .`],
    ['a count that is empty', `${NAME_RULE} ; sh:minCount "" .`],
    ['a path missing from a property shape', `${TARGETED} ; a sh:PropertyShape ; sh:class ex:C .`],
    ['a path missing below', `${TARGETED} ; sh:property rule:x ; sh:class ex:C .`],
    ['a path on a node shape', `${NAME_RULE} ; a sh:NodeShape ; sh:minCount 1 .`],
    ['nothing that it demands', `${TARGETED} .`],
    ['sh:and beside a path', `${NAME_RULE} ; sh:and ( [ sh:path ex:p ; sh:minCount 1 ] ) .`],
    ['a qualified count and no shape', `${NAME_RULE} ; sh:qualifiedMinCount 1 .`],
    ['a qualified shape and no count', `${NAME_RULE} ; sh:qualifiedValueShape [ sh:class ex:C ] .`],
  ])('refuses a rule with %s', async (_, shapes) => {
    expect(await refusal(shapes)).toMatch(/^unchecked-shape: .*\/rules\/x /u);
  });

  it.each([
    ['that nothing uses', 'rule:y a sh:NodeShape ; sh:message "y" ; sh:nodeKind sh:IRI .'],
    ['that is only spoken of', 'ex:doc ex:about rule:y . rule:y sh:nodeKind sh:IRI .'],
    ['in a ring', 'rule:y sh:node rule:z . rule:z sh:node rule:y .'],
    ['of a kind that SHACL does not have', 'ex:g a sh:PropertyGroup .'],
    ['under a misspelt address', 'rule:y <https://www.w3.org/ns/shacl#nodeKind> ex:C .'],
    ['of a type that is misspelt', 'rule:y a <http://www.w3.org/ns/shacle#NodeShape> .'],
    ['of a type of another vocabulary', 'rule:y a ex:PropertyShape .'],
  ])('refuses a shape beside the rules %s', async (_, more) => {
    expect(await refusal(`${NODE_RULE} . ${more}`)).toMatch(/^unchecked-shape: .*sh:targetClass/u);
  });

  it.each([
    ['another vocabulary', '<http://www.w3.org/ns/shacle#minLength> 3'],
    ['no vocabulary of shapes', 'ex:note "n"'],
  ])('refuses a word of %s on a shape', async (_, use) => {
    expect(await refusal(`${NODE_RULE} ; ${use} .`)).toMatch(/^unchecked-shape: .*supported/u);
  });

  it('says where a shape with no address is, and what to do with a field that is only allowed', async () => {
    const said = await refusal(`${NODE_RULE} ; sh:closed true ;
      sh:or ( [ sh:property [ sh:path ex:name ] ] ) .`);

    expect(said).toContain('/name');
    expect(said).toContain('/rules/x');
    expect(said).toContain('demands nothing');
    expect(said).toContain('sh:ignoredProperties');
  });

  it('refuses a step of a path that has an address', async () => {
    const said = await refusal(`${TARGETED} ; sh:minCount 1 ; sh:path ( ex:s ) .
      ex:s sh:inversePath ex:p .`);

    expect(said).toMatch(/^unchecked-shape: .*\/s says .*#inversePath/u);
  });

  it('says which shape a fault is in, and not which cell of a named list', async () => {
    const said = await refusal(`${NODE_RULE} ; sh:or ex:l .
      ex:l rdf:first [ sh:nodeKnd sh:IRI ] ; rdf:rest () .`);

    expect(said).toContain('inside https://example.test/rules/x');
  });

  it('says that a shape is not there, apart from one that demands nothing', async () => {
    expect(await refusal(`${NODE_RULE} ; sh:node rule:typo .`)).toMatch(
      /rule.*\/typo .*not among/u,
    );
  });

  it('names every fault of the shapes in one run', async () => {
    const said = await refusal(
      `${NODE_RULE} ; sh:order 1 ; sh:pattern "(" ; sh:node [ sh:flags "i" ] .`,
    );

    expect(said).toContain('shacl#order');
    expect(said).toContain('shacl#pattern');
    expect(said).toContain('shacl#flags');
  });

  it('asks for the shapes that owl:imports would fetch', async () => {
    const said = await refusal(`${NODE_RULE} . ex:shapes owl:imports ex:more .`);

    expect(said).toMatch(/^unchecked-shape: .*\/more.*owl:imports.*Hand over/u);
  });

  it('refuses a graph of shapes that holds no rule', async () => {
    expect(await refusal('ex:Plan a rdfs:Class .')).toMatch(/^unchecked-shape: .*no rule/u);
  });

  it('accepts what is said beside the rules in other words than those of SHACL', async () => {
    const shapes = turtle(`${NODE_RULE} ; rdfs:label "a plan" ; rdfs:comment "c" ;
        <http://purl.org/dc/terms/identifier> "019b56a0-0000-7000-8000-000000000000" .
      ex:Plan a rdfs:Class ; rdfs:subClassOf ex:Thing ; ex:note "n" .`);

    expect(await checkShapes({ data: plan, shapes })).toStrictEqual(ok([]));
  });
});
