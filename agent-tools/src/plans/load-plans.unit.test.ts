/** Proves that no line of a page that was made from Turtle is told, and that each line of a page that is a file is. */

import { describe, expect, it } from 'vitest';

import { withoutLines } from './load-plans.js';

const HEADING =
  'Line 9: "Two" is a second heading. Line 10 makes a heading of the text above it. If not, leave a line.';

describe('what is said of a fault', () => {
  it.each([
    ['a.ttl', 'Line 4: colour is not a field here.', 'colour is not a field here.'],
    [
      'a.ttl',
      HEADING,
      '"Two" is a second heading. A line under it makes a heading of the text above it. If not, leave a line.',
    ],
    ['a.ttl', 'The title says "Line 4: red".', 'The title says "Line 4: red".'],
    ['a.md', HEADING, HEADING],
  ])('of %s', (path, message, told) => {
    expect(withoutLines({ path, message })).toStrictEqual({ path, message: told });
  });
});
