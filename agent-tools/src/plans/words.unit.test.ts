/** Proves which word a writer types for a property, from the text of a JSON-LD context. */

import { describe, expect, it } from 'vitest';

import { wordsOf } from './words.js';

const TERM = 'https://example.test/plans#';
const context = {
  '@version': 1.1,
  id: '@id',
  criteria: {
    '@id': `${TERM}hasCriterion`,
    '@container': '@list',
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
