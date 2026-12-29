/** Proves which addresses in a text are given another start, how each is spelled, and what is refused. */

import { mapErr, ok, unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { changeAddress, type AddressChange } from './change-address.js';

const OLD = 'https://example.net/old/';
const NEW = 'https://words.example.net/';

const change = (text: string, asked: Partial<AddressChange> = {}) =>
  changeAddress([{ path: 'a.ttl', text }], { held: OLD, to: NEW, was: undefined, ...asked });

/** The text with its addresses changed, or as it was where nothing in it is to change. */
const changed = (text: string, asked?: Partial<AddressChange>): string => {
  const files = unwrapOrThrow(mapErr(change(text, asked), ({ message }) => new Error(message)));
  return files.map((file) => file.text).join();
};

describe('a change of the address', () => {
  it.each([
    ['a plain dot', '<https://example.net/old/a#b>', '<https://words.example.net/a#b>'],
    ['a dot in brackets', '^https://example[.]net/old/a$', '^https://words[.]example[.]net/a$'],
    [
      'an escaped dot',
      String.raw`^https://example\.net/old/a$`,
      String.raw`^https://words\.example\.net/a$`,
    ],
    [
      'a dot escaped inside a string',
      String.raw`"^https://example\\.net/old/a$"`,
      String.raw`"^https://words\\.example\\.net/a$"`,
    ],
  ])('spells %s as it was spelled, there and back to the same text', (_dot, before, after) => {
    expect(changed(before)).toBe(after);
    expect(changed(after, { held: NEW, to: OLD })).toBe(before);
  });

  it('changes every address of a text, each in its own spelling', () => {
    expect(changed('<https://example.net/old/a> https://example[.]net/old/b')).toBe(
      '<https://words.example.net/a> https://words[.]example[.]net/b',
    );
  });

  it('gives back only the files in which something changed', () => {
    const files = [
      { path: 'a.ttl', text: `<${OLD}a>` },
      { path: 'b.ttl', text: 'nothing' },
    ];

    expect(changeAddress(files, { held: OLD, to: NEW, was: undefined })).toStrictEqual(
      ok([{ path: 'a.ttl', text: `<${NEW}a>` }]),
    );
  });

  it.each([
    ['another folder', 'https://example.net/older/a'],
    ['another host', 'https://an.example.net/old/a'],
    ['another sign where the dot is', 'https://example-net/old/a'],
    ['another scheme', 'http://example.net/old/a'],
  ])('leaves an address alone that only looks alike: %s', (_what, alike) => {
    expect(changed(`${OLD}a ${alike}`)).toBe(`${NEW}a ${alike}`);
  });

  it('goes there and back where one address begins with the other', () => {
    const inside = `${OLD}ways/`;

    expect(changed(`<${OLD}a>`, { to: inside })).toBe(`<${inside}a>`);
    expect(changed(`<${inside}a>`, { held: inside, to: OLD })).toBe(`<${OLD}a>`);
  });

  it.each([
    ['does not begin with https://', 'http://words.example.net/'],
    ['does not end with /', 'https://words.example.net'],
    ['has a sign that a pattern would read as its own', 'https://words.example.net/(a)/'],
    ['has no dot, whose spelling would be lost', 'https://words/'],
  ])('refuses a new address that %s', (_why, to) => {
    expect(change(`<${OLD}a>`, { to })).toMatchObject({
      ok: false,
      error: { name: 'bad-address' },
    });
  });

  it.each([NEW, 'https://words[.]example[.]net/'])(
    'refuses a new address that stands in a file already, as %s',
    (standing) => {
      expect(change(`<${OLD}a> ${standing}b`)).toMatchObject({
        ok: false,
        error: { name: 'address-in-use' },
      });
    },
  );

  it('changes what is left of an old address that is named, beside the new one', () => {
    const was = 'https://example.net/lane/';

    expect(changed(`<${was}a> <${NEW}b>`, { was })).toBe(`<${NEW}a> <${NEW}b>`);
  });

  it('has nothing left to change where an earlier run changed every file', () => {
    expect(change(`<${NEW}a>`, { was: OLD })).toStrictEqual(ok([]));
  });

  it('refuses an old address that stands nowhere, with no new one either', () => {
    expect(change('nothing')).toMatchObject({ ok: false, error: { name: 'address-not-found' } });
  });
});
