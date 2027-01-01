import { describe, expect, it } from 'vitest';

import { cutProse } from './cut-prose.js';
import { editsBetween, withEdits } from './statement-edits.js';

const BEFORE = '@prefix : <urn:x> .\n\n:a\n  p:title "One" .\n\n:b\n  p:text "Two" .\n';

describe('the edits between two texts of a plan', () => {
  it('make the second of the first', () => {
    const after = '@prefix : <urn:x> .\n\n:a\n  p:title "Other" .\n\n:c\n  p:text "New" .\n';
    const edits = editsBetween('plan.ttl', BEFORE, after);
    expect(edits).toStrictEqual({
      of: 'plan.ttl',
      takes: [':a', ':b'],
      puts: [':a\n  p:title "Other" .', ':c\n  p:text "New" .'],
    });
    expect(withEdits(BEFORE, edits)).toBe(after);
  });
});

describe('a text that is cut into entries', () => {
  it.each([
    'One line.',
    'One line\nthat runs on.\n\nAnother.',
    '- One\n- Two\n  - [x] Three\n\n> A quotation.',
    '| A | B |\n| --- | --- |\n| 1 | 2 |\n',
    '```text\n- no list\n\nstill code\n```\n\nAfter it.',
  ])('joins again into the same text: %j', (text) => {
    const pieces = cutProse(text).map(({ before, text: words, after }) => before + words + after);
    expect(pieces.join('')).toBe(text);
  });

  it('has an entry for each item of a list, with its mark as layout', () => {
    expect(cutProse('- One\n- Two')).toStrictEqual([
      { before: '- ', text: 'One', after: '' },
      { before: '\n- ', text: 'Two', after: '' },
    ]);
  });
});
