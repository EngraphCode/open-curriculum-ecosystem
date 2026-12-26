import { describe, expect, it } from 'vitest';

import { markOfExactText, markOfText } from './content-mark.js';

describe('the mark of a text', () => {
  it('is fifteen hexadecimal digits, and another for another text', () => {
    expect(markOfExactText('The terms')).toMatch(/^[0-9a-f]{15}$/u);
    expect(markOfExactText('The words')).not.toBe(markOfExactText('The terms'));
  });

  it('changes with white space alone only where the text is marked exactly', () => {
    expect(markOfExactText('The  terms')).not.toBe(markOfExactText('The terms'));
    expect(markOfText(' The\n  terms\n')).toBe(markOfText('The terms'));
  });
});
