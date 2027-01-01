/** Proves what a relation puts into a graph, and which relations are refused in place of making nothing. */

import { ok, type Result } from '@oaknational/result';
import type { Quad } from '@oaknational/graph-core/term';
import { describe, expect, it } from 'vitest';

import { derive, readyRelations } from './derive.js';
import { ex, turtle } from './test-helpers/turtle.js';
import type { GraphError } from './types.js';

const plans = turtle(`
  ex:a ex:waits ex:b ; ex:title "A" .
  ex:b ex:waits ex:c .
  ex:c ex:kind ex:Odd .
`);
const VOCABULARY = {
  terms: new Set(['waits', 'title', 'kind', 'before', 'after'].map(ex)),
  relations: new Set(['before', 'after'].map(ex)),
};
const BEFORE = 'CONSTRUCT { ?one ex:before ?two } WHERE { ?two ex:waits+ ?one }';
const AFTER = 'CONSTRUCT { ?two ex:after ?one . } WHERE { ?two ex:waits ?one }';

function made(...texts: readonly string[]): Result<readonly string[], GraphError> {
  const queries = texts.map((text, index) => ({
    name: `r${String(index + 1)}`,
    text: `# What waits.\nPREFIX ex: <${ex('')}>\n${text}`,
  }));
  const ready = readyRelations(queries, VOCABULARY);
  const statements = ready.ok ? derive(plans, ready.value) : ready;
  return statements.ok
    ? ok(
        statements.value
          .flatMap(({ quads }) => quads)
          .map(({ subject, predicate, object }: Quad) =>
            [subject, predicate, object].map(({ value }) => value.replace(ex(''), '')).join(' '),
          )
          .toSorted((a, b) => a.localeCompare(b)),
      )
    : statements;
}

describe('a derived relation', () => {
  it('gives its statements, and none of those that were there', () => {
    expect(made(BEFORE)).toStrictEqual(ok(['b before a', 'c before a', 'c before b']));
  });

  it('stands beside another, in either order', () => {
    const both = made(BEFORE, AFTER);

    expect(both).toMatchObject({ ok: true, value: { length: 5 } });
    expect(made(AFTER, BEFORE)).toStrictEqual(both);
  });

  it('says of each what it made, by its name, also where that is nothing', () => {
    const queries = [
      { name: 'before', text: `PREFIX ex: <${ex('')}>\n${BEFORE}` },
      {
        name: 'none',
        text: `PREFIX ex: <${ex('')}>\n${AFTER.replace('?two ex:waits', 'ex:kind ex:waits ?two . ?two ex:waits')}`,
      },
    ];
    const ready = readyRelations(queries, VOCABULARY);
    const derived = ready.ok ? derive(plans, ready.value) : ready;

    expect(
      derived.ok && derived.value.map(({ name, quads }) => [name, quads.length]),
    ).toStrictEqual([
      ['before', 3],
      ['none', 0],
    ]);
  });

  it('makes several statements of one answer', () => {
    expect(
      made(
        'CONSTRUCT { ?a ex:after ?b . ?b ex:before ?a } { ?a ex:waits ?b FILTER(?b = ex:kind) }',
      ),
    ).toStrictEqual(ok([]));
    expect(
      made('CONSTRUCT { ?a ex:after ?b . ?b ex:before ?a } { ?a ex:waits ?b ; ex:title ?t }'),
    ).toStrictEqual(ok(['a after b', 'b before a']));
  });

  it('may name a variable, a text or a comment as the word for a graph', () => {
    const body = '?graph ex:waits ?b FILTER(STR(?b) != "GRAPH ex:kind {") # GRAPH ex:kind {\n';

    expect(made(`CONSTRUCT { ?graph ex:after ?b } { ${body} }`)).toStrictEqual(
      ok(['a after b', 'b after c']),
    );
  });

  it('is nothing where there is no relation', () => {
    expect(made()).toStrictEqual(ok([]));
  });

  it.each<[string, readonly string[], GraphError['name'], string]>([
    [
      'asks for a term that is not declared',
      ['CONSTRUCT { ?a ex:after ?b } { ?a ex:wiats ?b }'],
      'term-not-declared',
      `asks for ${ex('wiats')}`,
    ],
    [
      'makes a term that is not declared',
      ['CONSTRUCT { ?a ex:aftr ?b } { ?a ex:waits ?b }'],
      'term-not-declared',
      `makes ${ex('aftr')}`,
    ],
    [
      'makes what is declared, and is no relation',
      ['CONSTRUCT { ?a ex:title ?b } { ?a ex:waits ?b }'],
      'term-not-declared',
      `makes ${ex('title')}`,
    ],
    [
      'has a prefix that is not declared',
      ['CONSTRUCT { ?a ex:after ?b } { ?a xe:waits ?b }'],
      'term-not-declared',
      'asks for xe:waits',
    ],
    [
      'asks a graph with a name',
      ['CONSTRUCT { ?a ex:after ?b } { GRAPH ex:kind { ?a ex:waits ?b } }'],
      'graph-refused',
      'by GRAPH',
    ],
    [
      'asks a graph with its name written against the word',
      ['CONSTRUCT { ?a ex:after ?b } { ?a ex:waits ?b . GRAPHex:kind { ?a ex:waits ?b } }'],
      'graph-refused',
      'by GRAPH',
    ],
    [
      'asks for the time',
      ['CONSTRUCT { ?a ex:after ?b } { ?a ex:waits ?b FILTER(?b = <urn:value:now>) }'],
      'unbound-value',
      'urn:value:now',
    ],
    [
      'asks for what another makes',
      [BEFORE, 'CONSTRUCT { ?a ex:after ?b } { ?b ex:before ?a }'],
      'relation-feeds-relation',
      'The relation r2 asks for',
    ],
    [
      'asks for what a later one makes',
      ['CONSTRUCT { ?a ex:after ?b } { ?b ex:before ?a }', BEFORE],
      'relation-feeds-relation',
      'the relation r2 makes',
    ],
    [
      'asks for what it makes itself',
      ['CONSTRUCT { ?a ex:after ?b } { ?a ex:waits|ex:after ?b }'],
      'relation-feeds-relation',
      'it makes itself',
    ],
    [
      'makes a statement of a variable that it does not ask for',
      ['CONSTRUCT { ?a ex:after ?c } { ?a ex:waits ?b }'],
      'bad-relation',
      '?c',
    ],
    [
      'gives an answer without one of the two',
      ['CONSTRUCT { ?a ex:after ?c } { ?a ex:waits ?b OPTIONAL { ?a ex:kind ?c } }'],
      'bad-row',
      '?c',
    ],
    [
      'gives a text in the place of a node',
      ['CONSTRUCT { ?a ex:after ?c } { ?a ex:title ?c }'],
      'bad-row',
      '?c',
    ],
    [
      'gives a whole statement in the place of a node',
      ['CONSTRUCT { ?a ex:after ?c } { ?a ex:waits ?b BIND(<<( ?a ex:waits ?b )>> AS ?c) }'],
      'bad-row',
      '?c',
    ],
    [
      'gives a text as what the relation is of',
      ['CONSTRUCT { ?c ex:after ?a } { ?a ex:title ?c }'],
      'bad-row',
      '?c',
    ],
    ['is a SELECT', ['SELECT ?a { ?a ex:waits ?b }'], 'bad-relation', 'CONSTRUCT'],
    [
      'has no statement to make',
      ['CONSTRUCT { } { ?a ex:waits ?b }'],
      'bad-relation',
      'no statement',
    ],
    ['has only what it asks', ['CONSTRUCT WHERE { ?a ex:waits ?b }'], 'bad-relation', 'CONSTRUCT'],
    [
      'makes a node of its own',
      ['CONSTRUCT { ?a ex:after _:new } { ?a ex:waits ?b }'],
      'bad-relation',
      'two variables',
    ],
    [
      'makes a relation that only the graph names',
      ['CONSTRUCT { ?a ?p ?b } { ?a ?p ?b }'],
      'bad-relation',
      'two variables',
    ],
    [
      'opens with a base, by which an address could be written that is not seen',
      [`BASE <${ex('')}> CONSTRUCT { ?a ex:after ?b } { ?a <waits> ?b }`],
      'bad-relation',
      'does not open so',
    ],
    ['never closes', ['CONSTRUCT { ?a ex:after ?b'], 'bad-relation', 'does not open so'],
    [
      'cannot be read by the engine',
      ['CONSTRUCT { ?a ex:after ?b } { ?a ex:waits ?b'],
      'engine-failed',
      'could not be read',
    ],
    [
      'asks another server',
      ['CONSTRUCT { ?a ex:after ?b } { SERVICE ex:waits { ?a ex:waits ?b } }'],
      'service-refused',
      'SERVICE',
    ],
  ])('is refused when it %s', (_, texts, name, says) => {
    const result = made(...texts);

    expect(result).toMatchObject({ ok: false, error: { name } });
    expect(!result.ok && result.error.message).toMatch(/^The relation r[12]\b/u);
    expect(!result.ok && result.error.message).toContain(says);
  });
});
