import { namedNode, quad } from '@oaknational/graph-core/data-factory';
import { describe, expect, it } from 'vitest';

import { withGraph } from './open-graph.js';
import { select } from './select.js';
import { ex } from './test-helpers/turtle.js';

const node = namedNode(ex('a'));
const PREFIXES = 'PREFIX : <urn:x:> PREFIX ex: <urn:y:> PREFIX service: <urn:z:>';

/** The name of the error that `select` gives, or "accepted". */
function outcome(body: string): string {
  return outcomeOf(`${PREFIXES} SELECT * ${body}`);
}

/** The name of the error for a whole query, or "accepted". */
function outcomeOf(query: string): string {
  const result = withGraph([quad(node, node, node)], (graph) => select(graph, query, {}));
  return result.ok ? 'accepted' : result.error.name;
}

describe('a query that asks another server', () => {
  it.each([
    ['plainly', '{ SERVICE <urn:s> { ?s ?p ?o } }'],
    ['in silence', '{ SERVICE SILENT <urn:s> { ?s ?p ?o } }'],
    ['in mixed case', '{ sErViCe sIlEnT <urn:s> { } }'],
    [
      'with a comment and a line break beside it',
      '{ ?s ?p ?o .#a\nSERVICE#b\r\nSILENT\n<urn:s>{} }',
    ],
    ['with nothing between it and its neighbours', "{?s ?p 'a'SERVICE<urn:s>{}}"],
    ['after a number', '{ ?s ?p 1SERVICE SILENT<urn:s>{} }'],
    ['after true', '{ ?s ?p trueSERVICE SILENT<urn:s>{} }'],
    ['after a prefix that stands alone', '{ ?s ?p ex:.SERVICE SILENT<urn:s>{} }'],
    ['after a text that holds other quotes', `{ ?s ?p "'''" . SERVICE SILENT <urn:s> {} #'''\n }`],
    ['after an address with a hash in it', '{ ?s ?p <urn:s#x> . SERVICE SILENT <urn:s> {} }'],
    ['after an escaped quote', String.raw`{ ?s ?p "\"" . SERVICE SILENT <urn:s> {} }`],
    ['by a name that starts at once', '{ SERVICEex:s{} }'],
    ['by a name with the empty prefix', '{ SERVICE:s{} }'],
    ['by a variable', '{ ?s ?p ?o SERVICE ?o {} }'],
    ['deep inside', '{ ?s ?p ?o FILTER NOT EXISTS { { SERVICE SILENT <urn:s> {} } } }'],
  ])('is refused, written %s', (_, body) => {
    expect(outcome(body)).toBe('service-refused');
  });

  it.each([
    ['a text', '{ ?s ?p ?o FILTER(?o != "SERVICE <urn:s> {}") }'],
    ['a long text', `{ ?s ?p ?o FILTER(?o != '''it's a "SERVICE" <urn:s> {}''') }`],
    ['a comment', '{ ?s ?p ?o } # SERVICE <urn:s> {}'],
    ['an address', '{ ?s ?p ?o FILTER(?o != <urn:SERVICE#service>) }'],
    ['a prefix', '{ ?s ?p ?o . FILTER NOT EXISTS { ?s service:a ?o } }'],
    ['the end of a name', '{ ?s ?p ?o . FILTER NOT EXISTS { ?s ex:web.service ex:Service } }'],
    ['a variable', '{ ?service ?p $SERVICE }'],
    ['a node with no address', '{ _:service ?p ?o }'],
    ['a language', '{ ?s ?p ?o FILTER(?o != "x"@service) }'],
  ])('is not seen in a query that holds the word in %s', (_, body) => {
    expect(outcome(body)).toBe('accepted');
  });
});

describe('a query where it is unclear what a "less than" sign opens', () => {
  it.each([
    [
      'a number and a comment',
      '{ ?s ?p ?o FILTER(?o<5#> """\n) SERVICE SILENT <urn:s> {} #"""\n }',
    ],
    ['a prefixed name and a comment', '{ ?s ?p ?o FILTER(?o<ex:b#>\n5) }'],
    ['an address with an escape in it', String.raw`{ ?s ?p <urn:\u0076alue> }`],
  ])('is refused, with %s', (_, body) => {
    expect(outcome(body)).toBe('unclear-query');
  });

  it.each([
    ['SERVICE', String.raw`{ \u0053ERVICE SILENT <urn:s> {} }`],
    ['SERVICE, inside the word', String.raw`{ S\u0045RVICE SILENT <urn:s> {} }`],
    ['SERVICE, after a number', String.raw`{ ?s ?p 1\u0053ERVICE SILENT <urn:s> {} }`],
    ['GRAPH', String.raw`{ \u0047RAPH ?g {} }`],
    ['NOW()', String.raw`{ BIND(\u004eOW() AS ?x) }`],
    ['NOW(), in the long form', String.raw`{ BIND(N\U0000004fW() AS ?x) }`],
    ['RAND()', String.raw`{ BIND(\u0052AND() AS ?x) }`],
    ['UUID()', String.raw`{ BIND(\u0055UID() AS ?x) }`],
    ['STRUUID()', String.raw`{ BIND(STR\u0055UID() AS ?x) }`],
    ['BNODE()', String.raw`{ BIND(\u0042NODE() AS ?x) }`],
    ['a prefix', String.raw`{ ?s e\u0078:p ?o }`],
    ['a variable', String.raw`{ ?\u0073 ?p ?o }`],
  ])('is refused, with the escape of a character in %s', (_, body) => {
    expect(outcome(body)).toBe('unclear-query');
  });

  it('is refused, with the escape of a character in FROM', () => {
    const query = String.raw`SELECT * \u0046ROM <urn:g> { ?s ?p ?o }`;

    expect(outcomeOf(query)).toBe('unclear-query');
  });

  it.each([
    ['a text', String.raw`{ ?s ?p ?o FILTER(?o != "\u0053ERVICE") }`],
    ['a comment', String.raw`{ ?s ?p ?o } # \u0053ERVICE`],
  ])('is accepted, with the escape of a character in %s', (_, body) => {
    expect(outcome(body)).toBe('accepted');
  });

  it('is accepted, with a sign in a name that is written with a stroke before it', () => {
    expect(outcome(String.raw`{ ?s ?p ?o FILTER(?o != ex:it\'s) }`)).toBe('accepted');
  });

  it('is refused where the prefix stands straight after its keyword', () => {
    const body = 'FILTER(true||1 <ex:a)SERVICE#>\nSILENT ex:s{}';

    expect(outcomeOf(`PREFIXex: <urn:x:> SELECT * { ?s ?p ?o ${body} }`)).toBe('unclear-query');
  });
});

describe('a query that chooses among graphs', () => {
  it.each([
    ['GRAPH and a variable', 'SELECT * { GRAPH ?g { ?s ?p ?o } }'],
    ['GRAPH and a variable, with nothing around them', 'SELECT * {{}graph?g{ ?s ?p ?o }}'],
    ['GRAPH and a node with no address', 'SELECT * { GRAPH _:g { ?s ?p ?o } }'],
    ['FROM', 'SELECT * FROM <urn:g> { ?s ?p ?o }'],
    ['FROM NAMED', 'SELECT * FROM NAMED <urn:g> { ?s ?p ?o }'],
    ['FROM, with nothing around it', 'PREFIX : <urn:x:> SELECT *from:g WHERE { ?s ?p ?o }'],
  ])('is refused, by %s', (_, query) => {
    expect(outcomeOf(query)).toBe('graph-refused');
  });

  it.each([
    ['an address', '{ GRAPH <urn:g> { ?s ?p ?o } }'],
    ['a name', '{ graph#c\nex:g { ?s ?p ?o } }'],
    ['a name, with nothing around it', '{{}graph:a{ ?s ?p ?o }}'],
  ])('is accepted where it names the graph by %s', (_, body) => {
    expect(outcome(body)).toBe('accepted');
  });
});

describe('a query that would not answer the same way twice', () => {
  it.each([
    ['NOW()', '{ BIND(NOW() AS ?x) }'],
    ['the time in small letters, and a comment', '{ BIND(now#c\n() AS ?x) }'],
    ['the time straight after a number', '{ FILTER(1<2&&2=1||?x<now ( )) }'],
    ['RAND()', '{ BIND(RAND() AS ?x) }'],
    ['UUID()', '{ BIND(UUID() AS ?x) }'],
    ['BNODE()', '{ BIND(BNODE() AS ?x) }'],
    ['STRUUID()', '{ BIND(StrUUID() AS ?x) }'],
  ])('is refused, by %s', (_, body) => {
    expect(outcome(body)).toBe('unrepeatable-query');
  });
});

describe('a query that only speaks of such words', () => {
  it.each([
    ['a text', '{ ?s ?p ?o FILTER(?o != "NOW() FROM GRAPH") }'],
    ['a comment', '{ ?s ?p ?o } # NOW() RAND() FROM <urn:g>'],
    ['an address', '{ ?s ?p ?o FILTER(?o != <urn:now#graph>) }'],
    ['a variable', '{ ?now ?from ?graph }'],
    ['a name', '{ ?s ?p ?o FILTER NOT EXISTS { ?s ex:now ex:from } }'],
    ['a prefix', '{ ?s ?p ?o FILTER NOT EXISTS { ?s now:a from:b ; graph:c rand:d } }'],
  ])('is accepted, with the word in %s', (_, body) => {
    const prefixes = 'PREFIX ex: <urn:y:> PREFIX now: <urn:n:> PREFIX from: <urn:f:>';
    const more = 'PREFIX graph: <urn:g:> PREFIX rand: <urn:r:>';

    expect(outcomeOf(`${prefixes} ${more} SELECT * ${body}`)).toBe('accepted');
  });
});
