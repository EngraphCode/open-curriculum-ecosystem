/** Proves which addresses a rule names, from the text of a query and from the statements of shapes. */

import { parseTurtle } from '@oaknational/graph-ingest/turtle';
import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { namedInQuery, namedInShapes } from './named-terms.js';

const TERM = 'https://example.test/plans#';

describe('the addresses that a query names', () => {
  it('are whole, however each is written', () => {
    const named = namedInQuery(
      `PREFIX t: <${TERM}>\nSELECT ?a { ?a a t:Plan ; t:serves/^t:holds ?b ; <${TERM}state> t:open }`,
    );

    expect([...named]).toStrictEqual(
      ['Plan', 'serves', 'holds', 'state', 'open'].map((name) => `${TERM}${name}`),
    );
  });

  it('are none that stand in a comment, in a text or in a PREFIX line', () => {
    const named = namedInQuery(
      `PREFIX t: <${TERM}>\n# t:one\nSELECT ?a { ?a ?b "t:two" . _:c ?d ?a }`,
    );

    expect(named.size).toBe(0);
  });

  it('take the prefix as it was last declared, and keep a name whose prefix is not declared as it is', () => {
    const named = namedInQuery(
      `PREFIX t: <https://example.test/old#>\nPREFIX t: <${TERM}>\nSELECT ?a { ?a t:state u:open }`,
    );

    expect([...named]).toStrictEqual([`${TERM}state`, 'u:open']);
  });
});

describe('the addresses that a shape names', () => {
  it('are those of the nodes that it holds too, and not those of another shape', () => {
    const shapes = unwrap(
      parseTurtle(
        `@prefix t: <${TERM}> .\nt:one t:path ( t:serves [ t:inverse t:holds ] ) ; t:part t:two .\nt:two t:path t:state .`,
      ),
    );
    const named = namedInShapes([...shapes.dataset]);

    expect([...named.keys()]).toStrictEqual([`${TERM}one`, `${TERM}two`]);
    expect(named.get(`${TERM}one`)).toContain(`${TERM}holds`);
    expect(named.get(`${TERM}one`)).not.toContain(`${TERM}state`);
    expect(named.get(`${TERM}two`)).toContain(`${TERM}state`);
  });
});
