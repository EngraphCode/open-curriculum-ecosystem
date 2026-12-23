import { namedNode, quad } from '@oaknational/graph-core/data-factory';
import { describe, expect, it } from 'vitest';

import { openGraph } from './open-graph.js';
import { select } from './select.js';
import { ex } from './test-helpers/turtle.js';

const node = namedNode(ex('a'));
const PREFIXES = 'PREFIX : <urn:x:> PREFIX ex: <urn:y:> PREFIX service: <urn:z:>';

/** The name of the error that `select` gives, or "accepted". */
function outcome(body: string): string {
  const graph = openGraph([quad(node, node, node)]);
  const result = graph.ok ? select(graph.value, `${PREFIXES} SELECT * ${body}`, {}) : graph;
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
    ['after a comparison', '{ ?s ?p ?o FILTER(?o<5#> """\n) SERVICE SILENT <urn:s> {} #"""\n }'],
    [
      'after a comparison with a prefixed name',
      '{ ?s ?p ?o FILTER(?o<ex:b#> """\n) SERVICE SILENT <urn:s> {} #"""\n }',
    ],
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
    ['the graph asked', '{ ?s ?p ?o . FILTER NOT EXISTS { GRAPH service:g { ?s ?p ?o } } }'],
    ['the end of a name', '{ ?s ?p ?o . FILTER NOT EXISTS { ?s ex:web.service ex:Service } }'],
    ['a variable', '{ ?service ?p $SERVICE }'],
    ['a node with no address', '{ _:service ?p ?o }'],
    ['a language', '{ ?s ?p ?o FILTER(?o != "x"@service) }'],
  ])('is not seen in a query that holds the word in %s', (_, body) => {
    expect(outcome(body)).toBe('accepted');
  });
});
