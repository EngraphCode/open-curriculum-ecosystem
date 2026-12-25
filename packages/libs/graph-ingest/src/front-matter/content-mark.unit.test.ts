import { describe, expect, it } from 'vitest';

import { contentMark, marksOfFile, substanceMarks } from './content-mark.js';

const FIELDS = ['id: one', 'title: The terms'];
const PAGE = ['# The terms', '', 'What they are.'];

describe('contentMark', () => {
  it('is fifteen hexadecimal digits', () => {
    expect(contentMark({ typed: FIELDS, page: PAGE })).toMatch(/^[0-9a-f]{15}$/u);
  });

  it.each([
    ['another id', ['id: two', 'title: The terms'], PAGE],
    ['a version', [...FIELDS, 'version: one'], PAGE],
    ['an agreement', [...FIELDS, 'agreed:', '  - id: three', '    at: then'], PAGE],
    ['an agreement whose list is not indented', [...FIELDS, 'agreed:', '- id: three'], PAGE],
    ['white space alone', FIELDS, ['# The  terms', 'What they', 'are.', '']],
  ])('does not change with %s', (_name, fields, page) => {
    expect(contentMark({ typed: fields, page })).toBe(contentMark({ typed: FIELDS, page: PAGE }));
  });

  it.each([
    ['a field', ['id: one', 'title: The words'], PAGE],
    ['a field after an agreement', ['agreed: { at: then }', ...FIELDS, 'place: 2'], PAGE],
    ['an id inside a part', [...FIELDS, 'criteria:', '  - id: three'], PAGE],
    ['a state', [...FIELDS, 'state: live'], PAGE],
    ['a word of the page', FIELDS, ['# The terms', '', 'What they were.']],
  ])('changes with %s', (_name, fields, page) => {
    expect(contentMark({ typed: fields, page })).not.toBe(
      contentMark({ typed: FIELDS, page: PAGE }),
    );
  });
});

describe('substanceMarks', () => {
  const AGREED = [...FIELDS, 'state: named'];
  const WRITTEN = [
    ...FIELDS,
    'state: live',
    'stages:',
    '  - id: three',
    'checkpoints:',
    '- id: four',
  ];

  it('does not change with the state', () => {
    expect(substanceMarks({ typed: [...FIELDS, 'state: live'], page: PAGE })).toEqual(
      substanceMarks({ typed: AGREED, page: PAGE }),
    );
  });

  it('gives an outline that was written out the mark that it had, beside the one that it has', () => {
    const [outline] = substanceMarks({ typed: AGREED, page: PAGE });
    const [now, asOutline] = substanceMarks({ typed: WRITTEN, page: PAGE });

    expect({ isKept: asOutline === outline, isNew: now !== outline }).toEqual({
      isKept: true,
      isNew: true,
    });
  });
});

describe('marksOfFile', () => {
  it('are those of the fields and the page of the file', () => {
    const file = ['---', ...FIELDS, '---', ...PAGE].join('\r\n');

    expect(marksOfFile(file)).toEqual({
      content: contentMark({ typed: FIELDS, page: PAGE }),
      substance: substanceMarks({ typed: FIELDS, page: PAGE }),
    });
  });

  it.each(['# The terms', '---\ntitle: The terms\n'])('are none for %j', (text) => {
    expect(marksOfFile(text)).toBeUndefined();
  });
});
