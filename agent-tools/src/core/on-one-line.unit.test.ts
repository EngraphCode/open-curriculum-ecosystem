/** Proves that a text from outside cannot put a line of its own into a print. */

import { expect, it } from 'vitest';

import { onOneLine } from './on-one-line.js';

it.each([
  ['a\nb\r\tc', String.raw`a\nb\r\tc`],
  ['a\u001b[2Kb', String.raw`a\u{1b}[2Kb`],
  ['a\u2028b\u202ec', String.raw`a\u{2028}b\u{202e}c`],
  ['a plain text', 'a plain text'],
])('escapes what would break the line: %j', (text, line) => {
  expect(onOneLine(text)).toBe(line);
});
