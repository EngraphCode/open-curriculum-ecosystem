/** Proves which word a writer types for a property, from the text of a JSON-LD context. */

import { unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { fieldsOf, oneWordEach, wordsOf } from './words.js';

const TERM = 'https://example.test/plans#';
const context = {
  '@version': 1.1,
  id: '@id',
  criteria: {
    '@id': `${TERM}hasCriterion`,
    '@context': {
      '@base': 'https://example.test/base/',
      heading: `${TERM}title`,
      proofs: { '@id': `${TERM}hasProof`, '@context': { kind: { '@id': `${TERM}proofKind` } } },
    },
  },
  title: `${TERM}title`,
};

describe('the words of a context', () => {
  it('are its terms by the address that each stands for, the outermost where there are two', () => {
    const words = wordsOf(JSON.stringify({ '@context': context }));

    expect(Object.fromEntries(words)).toStrictEqual({
      [`${TERM}hasCriterion`]: 'criteria',
      [`${TERM}title`]: 'title',
      [`${TERM}hasProof`]: 'proofs',
      [`${TERM}proofKind`]: 'kind',
    });
  });

  it.each(['{', '[]', '{}'])('are none where the text holds no context: %s', (text) => {
    expect(wordsOf(text).size).toBe(0);
  });
});

describe('the fields of a context', () => {
  it('are each told by its word, its type, what its addresses are typed without, and its own words', () => {
    const state = {
      '@id': `${TERM}state`,
      '@type': '@vocab',
      '@context': { '@base': 'https://example.test/base/', 'not begun': `${TERM}notBegun` },
    };
    const fields = fieldsOf(JSON.stringify({ '@context': { state, title: `${TERM}title` } }));

    expect(fields.get(`${TERM}state`)).toStrictEqual({
      word: 'state',
      type: '@vocab',
      base: 'https://example.test/base/',
      values: new Map([[`${TERM}notBegun`, 'not begun']]),
    });
    expect(fields.get(`${TERM}title`)).toStrictEqual({ word: 'title', values: new Map() });
  });
});

describe('a context', () => {
  it('is refused where it has two words for one address, at whatever depth', () => {
    const { name, message } = unwrapErr(oneWordEach(JSON.stringify({ '@context': context })));

    expect(name).toBe('word-twice');
    expect(message).toContain(`${TERM}title: \`title\` and \`heading\``);
  });

  it('may have the same word for one address in several places', () => {
    const inPart = { '@id': `${TERM}holds`, '@context': { title: `${TERM}title` } };

    expect(
      oneWordEach(JSON.stringify({ '@context': { title: `${TERM}title`, part: inPart } })).ok,
    ).toBe(true);
  });

  it.each<[string, Readonly<Record<string, unknown>>]>([
    ['another word', { urgency: 'priority' }],
    ['another word, as its `@id`', { urgency: { '@id': 'priority' } }],
    ['a prefix', { plans: TERM, urgency: 'plans:priority' }],
    ['an address that an author could type a name after', { plans: TERM }],
    ['a prefix in the word itself', { 'plans:priority': { '@type': '@id' } }],
    ['a whole address as the word', { [`${TERM}priority`]: { '@type': '@id' } }],
    ['no address', { priority: {} }],
    ['nothing', { priority: null }],
    ['a link that is read backwards', { urgency: { '@reverse': `${TERM}priority` } }],
    ['a vocabulary that gives each word an address', { '@vocab': TERM }],
    ['another context, by its address', { '@import': 'https://example.test/more.jsonld' }],
    ['a list of contexts', { part: { '@id': `${TERM}part`, '@context': [{ a: `${TERM}a` }] } }],
    [
      'a map whose keys the loader drops',
      { urgency: { '@id': `${TERM}u`, '@container': '@index' } },
    ],
  ])('is refused where a word stands for %s', (_what, more) => {
    const text = JSON.stringify({ '@context': { priority: `${TERM}priority`, ...more } });
    const inPart = { part: { '@id': `${TERM}holds`, '@context': more } };

    expect(unwrapErr(oneWordEach(text)).name).toBe('bad-context');
    expect(unwrapErr(oneWordEach(JSON.stringify({ '@context': inPart }))).name).toBe('bad-context');
  });

  it('is refused where two words stand for what JSON-LD itself has a name for', () => {
    const text = JSON.stringify({ '@context': { type: '@type', level: '@type' } });

    expect(unwrapErr(oneWordEach(text)).name).toBe('word-twice');
  });

  it('names the word that is at fault, and what to write', () => {
    const text = JSON.stringify({ '@context': { urgency: 'priority' } });

    expect(unwrapErr(oneWordEach(text)).message).toMatch(/`urgency`.* whole address/u);
  });
});
