/** Proves which addresses a query names, from its text. */

import { describe, expect, it } from 'vitest';

import { addressesOf } from './query-addresses.js';

const TERM = 'https://example.test/plans#';

describe('the addresses that a query names', () => {
  it('are whole, however each is written', () => {
    const named = addressesOf(
      `PREFIX t: <${TERM}>\nSELECT ?a { ?a a t:Plan ; t:serves/^t:holds ?b ; <${TERM}state> t:open }`,
    );

    expect([...named]).toStrictEqual(
      ['Plan', 'serves', 'holds', 'state', 'open'].map((name) => `${TERM}${name}`),
    );
  });

  it('are none that stand in a comment, in a text or in a PREFIX line', () => {
    const named = addressesOf(
      `PREFIX t: <${TERM}>\n# t:one\nSELECT ?a { ?a ?b "t:two" . _:c ?d ?a }`,
    );

    expect(named.size).toBe(0);
  });

  it('take the prefix as it was last declared, and keep a name whose prefix is not declared as it is', () => {
    const named = addressesOf(
      `PREFIX t: <https://example.test/old#>\nPREFIX t: <${TERM}>\nSELECT ?a { ?a t:state u:open }`,
    );

    expect([...named]).toStrictEqual([`${TERM}state`, 'u:open']);
  });

  it('are the base too, by which another could be written that is not seen', () => {
    const named = addressesOf(`BASE <${TERM}>\nPREFIX t: <${TERM}>\nSELECT ?a { ?a t:state ?b }`);

    expect([...named]).toStrictEqual([TERM, `${TERM}state`]);
  });
});
