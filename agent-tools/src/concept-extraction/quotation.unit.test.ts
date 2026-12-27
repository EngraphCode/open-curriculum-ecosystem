import { describe, expect, it } from 'vitest';

import { locateQuotation, wordsOf } from './quotation.js';

const source = [
  '# Rule',
  '',
  '<!-- Never push to the “main” branch — not once -->',
  '> **Wait** for the long-',
  '> running check, unless the [owner](https://example.org/a) says so.',
].join('\n');

const locate = (quote: string): ReturnType<typeof locateQuotation> =>
  locateQuotation(quote, wordsOf(source));

describe('locateQuotation', () => {
  it.each([
    [
      'a comment mark, a dash and curly quotation marks',
      'Never push to the "main" branch - not once.',
      3,
      3,
    ],
    ['the other end that a comment may have', 'the main branch — not once --!>', 3, 3],
    ['a line wrap inside a quoted block, and emphasis', 'Wait for the long-running check', 4, 5],
    ['a link and a full stop at the end', 'unless the owner says so', 5, 5],
  ])('finds words that differ only by %s', (_, quote, first, last) => {
    expect(locate(quote)).toMatchObject({ state: 'found', firstLine: first, lastLine: last });
  });

  it('tells altered words apart, and says which they are', () => {
    expect(locate('Wait for the long-running test, unless the owner says so')).toMatchObject({
      state: 'altered',
      differs: ['test'],
    });
  });

  it.each([
    ['You must push to main today', [], ['not']],
    ['You really must not push to main today', ['really'], []],
    ['You must not pull to main today', ['pull'], ['push']],
    ['must push', [], ['not']],
  ])('names what %j adds to the text and what it leaves out', (quote, differs, leftOut) => {
    const rule = wordsOf('Read this first. You must not push to main today. Ask when in doubt.');
    expect(locateQuotation(quote, rule)).toMatchObject({ state: 'altered', differs, leftOut });
  });

  it('calls the same words in another order altered', () => {
    expect(locate('unless the owner so says')).toMatchObject({ state: 'altered' });
  });

  it('calls words that do not stand in the text missing', () => {
    expect(locate('Bake the bread at noon on Fridays')).toStrictEqual({ state: 'missing' });
  });

  it('takes the place inside the given lines where the words stand twice', () => {
    const twice = wordsOf('Wait here.\n\nWait here.\n');
    expect(locateQuotation('wait here', twice, [{ first: 3, last: 3 }])).toMatchObject({
      firstLine: 3,
    });
  });
});
