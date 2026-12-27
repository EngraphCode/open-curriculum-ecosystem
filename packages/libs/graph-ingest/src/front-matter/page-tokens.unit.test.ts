/** Proves of which texts a reader sees a letter or a digit. */

import { describe, expect, it } from 'vitest';

import { showsWords } from './page-tokens.js';

describe('showsWords', () => {
  it.each(['A member', '**A** member', 'A&nbsp;member', '`now`', '[a page](a.md)', '9'])(
    'sees words in %s',
    (text) => {
      expect(showsWords(text)).toBe(true);
    },
  );

  it.each([
    '',
    '&nbsp;',
    '&#8203;',
    '&#xA0; &emsp;',
    '\u3164',
    '![A member](a.png)',
    '[](a.md)',
    '...',
  ])('sees none in "%s"', (text) => {
    expect(showsWords(text)).toBe(false);
  });
});
