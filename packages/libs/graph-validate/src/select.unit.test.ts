import {
  blankNode,
  literal,
  namedNode,
  quad,
  tripleTerm,
} from '@oaknational/graph-core/data-factory';
import type { Literal, NamedNode, Quad } from '@oaknational/graph-core/term';
import { ok, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { withGraph, type OpenGraph } from './open-graph.js';
import { select, type Row } from './select.js';
import { ex, turtle } from './test-helpers/turtle.js';
import type { GraphError } from './types.js';

const XSD = 'http://www.w3.org/2001/XMLSchema#';
const plans = turtle(`
  ex:a a ex:Plan ; ex:serves ex:x ; ex:size 1 .
  ex:b a ex:Plan ; ex:serves ex:x ; ex:size 2 .
  ex:c a ex:Plan ; ex:serves ex:y ; ex:size 3 .
`);

function ask(
  data: readonly Quad[],
  query: string,
  values: Readonly<Record<string, NamedNode | Literal>> = {},
): Result<readonly Row[], GraphError> {
  return withGraph(data, (graph) => select(graph, query, values));
}

describe('select', () => {
  it('returns a row for each answer, with nothing for a column that has no value', () => {
    const query = `
      SELECT ?plan ?size ?name { ?plan <${ex('size')}> ?size .
        OPTIONAL { ?plan <${ex('name')}> ?name } } ORDER BY ?size LIMIT 1`;

    expect(ask(plans, query)).toStrictEqual(
      ok([
        new Map<string, NamedNode | Literal>([
          ['plan', namedNode(ex('a'))],
          ['size', literal('1', namedNode(`${XSD}integer`))],
        ]),
      ]),
    );
  });

  it('groups and counts', () => {
    const query = `
      SELECT ?parent (COUNT(?plan) AS ?count) { ?plan <${ex('serves')}> ?parent }
      GROUP BY ?parent HAVING (COUNT(?plan) > 1)`;

    expect(ask(plans, query)).toStrictEqual(
      ok([
        new Map<string, NamedNode | Literal>([
          ['parent', namedNode(ex('x'))],
          ['count', literal('2', namedNode(`${XSD}integer`))],
        ]),
      ]),
    );
  });

  it('reads a graph of its own only where the query names it, and nothing else there', () => {
    const [a, b, past] = [namedNode(ex('a')), namedNode(ex('b')), namedNode(ex('past'))];
    const data = [quad(a, a, b), quad(a, a, a, past)];

    const row = (value: NamedNode): ReturnType<typeof ask> => ok([new Map([['o', value]])]);
    expect(ask(data, 'SELECT ?o { ?s ?p ?o }')).toStrictEqual(row(b));
    expect(ask(data, `SELECT ?o { GRAPH <${ex('past')}> { ?s ?p ?o } }`)).toStrictEqual(row(a));
    expect(ask(data, `SELECT ?o { GRAPH <${ex('other')}> { ?s ?p ?o } }`)).toStrictEqual(ok([]));
  });

  it('compares what two graphs say of one node', () => {
    const data = [
      quad(namedNode(ex('a')), namedNode(ex('state')), literal('live')),
      quad(namedNode(ex('a')), namedNode(ex('state')), literal('open'), namedNode(ex('past'))),
    ];
    const query = `PREFIX ex: <${ex('')}>
      SELECT ?was { ?plan ex:state ?is GRAPH ex:past { ?plan ex:state ?was } FILTER(?is != ?was) }`;

    expect(ask(data, query)).toStrictEqual(ok([new Map([['was', literal('open')]])]));
  });

  it('gives back a node with no address by the name it had', () => {
    const data = [quad(blankNode('b7'), namedNode(ex('p')), literal('hei', 'nb'))];

    expect(ask(data, 'SELECT ?s ?o { ?s ?p ?o }')).toStrictEqual(
      ok([
        new Map<string, ReturnType<typeof blankNode> | Literal>([
          ['s', blankNode('b7')],
          ['o', literal('hei', 'nb')],
        ]),
      ]),
    );
  });

  it('may give back a number in another spelling than the data has', () => {
    const one = literal('01', namedNode(`${XSD}integer`));

    expect(
      ask([quad(namedNode(ex('a')), namedNode(ex('p')), one)], 'SELECT ?o { ?s ?p ?o }'),
    ).toStrictEqual(ok([new Map([['o', literal('1', namedNode(`${XSD}integer`))]])]));
  });

  it('does not run a query that is written in the data', () => {
    const data = [
      quad(
        namedNode(ex('a')),
        namedNode('http://www.w3.org/ns/shacl#select'),
        literal(`SELECT * { SERVICE <${ex('server')}> { ?s ?p ?o } }`),
      ),
    ];

    expect(ask(data, 'SELECT ?s { ?s ?p ?o }')).toStrictEqual(
      ok([new Map([['s', namedNode(ex('a'))]])]),
    );
  });

  it.each([
    ['an ASK', 'ASK { ?s ?p ?o }'],
    ['a CONSTRUCT that gives nothing', 'CONSTRUCT { ?s ?p ?o } { ?s <urn:none> ?o . ?s ?p ?o }'],
    ['an INSERT', 'INSERT DATA { <urn:a> <urn:b> <urn:c> }'],
    ['a DROP', 'BASE <urn:b> DROP ALL'],
    ['a DESCRIBE', 'PREFIX select: <urn:x:> DESCRIBE select:a'],
  ])('refuses %s', (_, query) => {
    expect(ask(plans, query)).toMatchObject({ ok: false, error: { name: 'not-a-select' } });
  });

  it('says that a prefix may have no whole address, where a SELECT is taken for another form', () => {
    const query = 'PREFIX ex: <plans/> SELECT ?s { ?s ?p ?o }';

    const result = ask(plans, query);

    expect(result).toMatchObject({ ok: false, error: { name: 'not-a-select' } });
    expect(!result.ok && result.error.message).toContain('a prefix has no whole address');
  });

  it('gives an error for a name that is too long to be read', () => {
    const query = `PREFIX ex: <urn:ex:> SELECT ?s { ?s ?p ex:${'a'.repeat(12_000_000)} }`;

    expect(ask([], query)).toMatchObject({ ok: false, error: { name: 'engine-failed' } });
  });

  it('says why a query cannot be read', () => {
    const result = ask(plans, 'SELECT ?s { ?s ?p');

    expect(result).toMatchObject({ ok: false, error: { name: 'engine-failed' } });
    expect(!result.ok && result.error.cause).toBeInstanceOf(Error);
  });
});

describe('a value in a query', () => {
  it.each([
    ['an address', namedNode('https://example.test/%7Ea?b=c#d')],
    ['a text that could close what it stands in', literal("a \"quote\"\nand > and } and ''' # \\")],
    ['a text with an escape in it', literal(String.raw`\u0022 } \n`, 'en-gb')],
    ['a text that looks like a value', literal('<urn:value:other> <urn:value:it>')],
    ['a time', literal('2026-12-23T18:00:00Z', namedNode(`${XSD}dateTime`))],
  ])('is read back as it was: %s', (_, value) => {
    expect(ask([], 'SELECT ?it { BIND(<urn:value:it>AS ?it) }', { it: value })).toStrictEqual(
      ok([new Map([['it', value]])]),
    );
  });

  it('is put in wherever it is named, in a group and in a comparison', () => {
    const query = `
      SELECT ?parent (COUNT(?plan) AS ?count) {
        { SELECT ?plan ?parent { ?plan <${ex('size')}> ?size ; <${ex('serves')}> ?parent .
            FILTER(?size<<urn:value:limit>) } }
        FILTER(?parent = <urn:value:parent>)
      } GROUP BY ?parent`;
    const values = {
      limit: literal('2', namedNode(`${XSD}integer`)),
      parent: namedNode(ex('x')),
    };

    expect(ask(plans, query, values)).toStrictEqual(
      ok([
        new Map<string, NamedNode | Literal>([
          ['parent', namedNode(ex('x'))],
          ['count', literal('1', namedNode(`${XSD}integer`))],
        ]),
      ]),
    );
  });

  it('is left alone in a text and in a comment', () => {
    const query = `SELECT ?it { # <urn:value:comment>
      BIND("<urn:value:text>" AS ?it) }`;

    expect(ask([], query)).toStrictEqual(ok([new Map([['it', literal('<urn:value:text>')]])]));
  });

  it.each([
    ['is not given', 'SELECT ?s { ?s ?p <urn:value:now> }'],
    ['has only the name of something every object has', 'SELECT ?s { ?s ?p <urn:value:toString> }'],
    [
      'stands beside a prefix of the same name',
      'PREFIX urn: <urn:x:> SELECT ?s { ?s ?p <urn:value:now> }',
    ],
    ['is misspelt', 'SELECT ?s { ?s ?p <URN:value:now> }'],
    ['is named through a prefix', 'PREFIX v: <urn:value:> SELECT ?s { ?s ?p v:now }'],
  ])('is refused where it %s', (_, query) => {
    expect(ask(plans, query)).toMatchObject({ ok: false, error: { name: 'unbound-value' } });
  });

  it('is refused where the query does not use it', () => {
    const result = ask(plans, 'SELECT ?s { ?s ?p ?o }', { nwo: literal('x') });

    expect(result).toMatchObject({ ok: false, error: { name: 'unused-value' } });
    expect(!result.ok && result.error.message).toContain('nwo');
  });

  it.each([
    ['an address that would close itself', namedNode('https://example.test/> } SELECT')],
    ['an address that is not whole', namedNode('plan')],
    ['a language that is none', literal('x', 'en" }')],
    ['a text with a base direction', { ...literal('x', 'ar'), direction: 'rtl' as const }],
  ])('is refused as %s', (_, value) => {
    expect(ask([], 'SELECT ?it { BIND(<urn:value:it> AS ?it) }', { it: value })).toMatchObject({
      ok: false,
      error: { name: 'bad-term' },
    });
  });
});

const EVERYTHING = 'SELECT ?s ?p ?o { ?s ?p ?o }';

function seen(graph: OpenGraph): Result<readonly Row[], GraphError> {
  return select(graph, EVERYTHING, {});
}

describe('withGraph', () => {
  const node = namedNode(ex('a'));

  it.each([
    [
      'a statement as a term that has a text with a base direction',
      quad(
        node,
        node,
        tripleTerm(node, node, tripleTerm(node, node, { ...literal('x', 'ar'), direction: 'rtl' })),
      ),
    ],
    [
      'a statement as a term that has an address that is not whole',
      quad(node, node, tripleTerm(node, node, namedNode('plan'))),
    ],
    ['an address that is not whole', quad(node, node, namedNode('plan'))],
  ])('refuses %s', (_, bad) => {
    expect(withGraph([bad], ok)).toMatchObject({ ok: false, error: { name: 'bad-term' } });
  });

  it('gives a graph for its use alone, so that nobody has to close one', () => {
    const kept = withGraph([quad(node, node, node)], ok);

    expect(kept.ok && select(kept.value, EVERYTHING, {})).toMatchObject({
      ok: false,
      error: { name: 'engine-failed' },
    });
  });

  it('takes the graph back when its use throws', () => {
    const kept: OpenGraph[] = [];
    const use = (graph: OpenGraph): Result<URL, GraphError> => {
      kept.push(graph);
      return ok(new URL('no address'));
    };

    expect(() => withGraph([quad(node, node, node)], use)).toThrow('Invalid URL');
    expect(kept.map((graph) => select(graph, EVERYTHING, {}).ok)).toStrictEqual([false]);
  });

  it('shows one graph nothing of another, before it or around it', () => {
    const other = namedNode(ex('b'));
    const alone = withGraph([quad(other, other, other)], seen);
    const inside = withGraph([quad(node, node, node)], () =>
      withGraph([quad(other, other, other)], seen),
    );
    const row = new Map([
      ['s', other],
      ['p', other],
      ['o', other],
    ]);

    expect([alone, inside]).toStrictEqual([ok([row]), ok([row])]);
  });
});
