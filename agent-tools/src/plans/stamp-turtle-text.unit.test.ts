/** Proves where the statements of a text of Turtle are found, and how an address is typed beside one. */

import { describe, expect, it } from 'vitest';

import { layoutOf, typedLike } from './stamp-turtle-text.js';

const START = '@prefix x: <https://example.org/x#> .\n';

/** Each statement of a text, with its value as it is typed at the place that is given for it. */
const foundIn = (text: string): readonly (readonly (string | undefined)[])[] =>
  layoutOf(text).statements.map(({ subject, property, value }) => [
    subject,
    property.address,
    value === undefined ? undefined : text.slice(value.from, value.to),
  ]);

const X = 'https://example.org/x#';

describe('the statements of a text of Turtle', () => {
  it('are found one by one, with the place of each value', () => {
    expect(foundIn(`${START}x:a x:b x:c, x:d ; x:e <${X}f> . x:g x:h x:i.`)).toStrictEqual([
      [`${X}a`, `${X}b`, 'x:c'],
      [`${X}a`, `${X}b`, 'x:d'],
      [`${X}a`, `${X}e`, `<${X}f>`],
      [`${X}g`, `${X}h`, 'x:i'],
    ]);
  });

  it.each([
    ['a comment', '# ; x:n x:o .\n x:c'],
    ['a name with a full stop and an escape in it', 'x:c.d\\,e'],
  ])('are not ended by %s', (_, value) => {
    expect(foundIn(`${START}x:a x:b ${value} .`)).toStrictEqual([
      [`${X}a`, `${X}b`, value.split(' ').at(-1)],
    ]);
  });

  it.each([
    ['a text', '"x:n \\" ; x:o ."'],
    ['a text of several lines', '"""x:n "" \\""" ;\nx:o ."""'],
    ['a text in the other quotes', "'x:n \" ; x:o .'"],
    ['a text with a type', '"1 ; ."^^x:t'],
    ['a text in a language', '"a . b"@en-GB'],
    ['a part with no address', '[ x:n x:o ; x:q ( x:r x:s ) ]'],
  ])('give no address for %s, and are not ended in it', (_, value) => {
    expect(foundIn(`${START}x:a x:b ${value} ; x:c x:d .`)).toStrictEqual([
      [`${X}a`, `${X}b`, undefined],
      [`${X}a`, `${X}c`, 'x:d'],
    ]);
  });

  it('are read by the prefix that stands before them, where one is given twice', () => {
    const again = 'x:a x:b x:c . PREFIX x: <https://example.org/y#> x:a x:b x:c .';

    expect(foundIn(START + again).map(([subject]) => subject)).toStrictEqual([
      `${X}a`,
      'https://example.org/y#a',
    ]);
  });
});

/** An address of this start, typed as the value of the first statement is. */
const like = (text: string, start: string): string | undefined => {
  const [one] = layoutOf(`${START}@prefix y: <https://example.org/y#> .\n${text}`).statements;
  return one?.value === undefined ? undefined : typedLike(one.value, start, 'new');
};

describe('an address that is typed as another one is', () => {
  it.each([
    ['by its prefix', 'x:a x:b x:c .', X, 'x:new'],
    [
      'by another prefix, where that has the start',
      'x:a x:b x:c .',
      'https://example.org/y#',
      'y:new',
    ],
    [
      'whole, where no prefix has the start',
      'x:a x:b x:c .',
      'https://z.org/',
      '<https://z.org/new>',
    ],
    ['whole, where the other is', `x:a x:b <${X}c> .`, X, `<${X}new>`],
  ])('stands %s', (_, text, start, expected) => {
    expect(like(text, start)).toBe(expected);
  });
});
