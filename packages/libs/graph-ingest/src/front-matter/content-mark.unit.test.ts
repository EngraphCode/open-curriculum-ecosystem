import { describe, expect, it } from 'vitest';

import { contentMark } from './content-mark.js';

const FIELDS = ['id: one', 'title: The terms'];
const PAGE = ['# The terms', '', 'What they are.'];

describe('contentMark', () => {
  it('is fifteen hexadecimal digits', () => {
    expect(contentMark(FIELDS, PAGE)).toMatch(/^[0-9a-f]{15}$/u);
  });

  it.each([
    ['another id', ['id: two', 'title: The terms'], PAGE],
    ['a version', [...FIELDS, 'version: one'], PAGE],
    ['an agreement', [...FIELDS, 'agreed:', '  - id: three', '    at: then'], PAGE],
    ['an agreement whose list is not indented', [...FIELDS, 'agreed:', '- id: three'], PAGE],
    ['white space alone', FIELDS, ['# The  terms', 'What they', 'are.', '']],
  ])('does not change with %s', (_name, fields, page) => {
    expect(contentMark(fields, page)).toBe(contentMark(FIELDS, PAGE));
  });

  it.each([
    ['a field', ['id: one', 'title: The words'], PAGE],
    ['a field after an agreement', ['agreed: { at: then }', ...FIELDS, 'place: 2'], PAGE],
    ['an id inside a part', [...FIELDS, 'criteria:', '  - id: three'], PAGE],
    ['a word of the page', FIELDS, ['# The terms', '', 'What they were.']],
  ])('changes with %s', (_name, fields, page) => {
    expect(contentMark(fields, page)).not.toBe(contentMark(FIELDS, PAGE));
  });
});
