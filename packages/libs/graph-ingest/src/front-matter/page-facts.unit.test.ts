import { describe, expect, it } from 'vitest';

import { readPageFacts } from './page-facts.js';

const HEADINGS = ['Job', 'Who gains'];

function pageText(...lines: readonly string[]): string {
  return `${lines.join('\n')}\n`;
}

describe('readPageFacts', () => {
  it('gives each level-two heading in order, with the text under it', () => {
    const page = pageText('## Job', '', 'Build it.', '', '### A part', '', '## Who gains', '');

    expect(readPageFacts(page, HEADINGS)).toMatchObject({
      ok: true,
      value: {
        sections: [
          { heading: 'Job', text: 'Build it.\n\n### A part' },
          { heading: 'Who gains', text: '' },
        ],
      },
    });
  });

  it.each([
    ['lower headings', ['### A part', '', '#### Smaller']],
    ['a comment', ['<!-- to do -->']],
    ['a comment over several lines', ['<!--', 'to do', '-->', '']],
  ])('calls a section empty that holds only %s', (_name, lines) => {
    expect(readPageFacts(pageText('## Job', ...lines), HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ text: '' }] },
    });
  });

  it.each([
    ['text beside a comment', ['<!-- to do --> Build it.'], 'Build it.'],
    ['a fenced block alone', ['```', '### not a heading', '```'], '```\n### not a heading\n```'],
  ])('gives the text of a section that holds %s', (_name, lines, text) => {
    expect(readPageFacts(pageText('## Job', ...lines), HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ text }] },
    });
  });

  it.each([
    ['a space before it', ' ## Job'],
    ['a tab after it', '##\tJob'],
    ['hashes at its end', '## Job ##'],
  ])('reads a heading with %s as Markdown does', (_name, line) => {
    expect(readPageFacts(pageText(line, 'Build it.'), HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ heading: 'Job', text: 'Build it.' }] },
    });
  });

  it('calls a section empty that holds a heading in a comment alone', () => {
    const page = pageText('## Job', '<!--', '## Who gains', '### All -->');

    expect(readPageFacts(page, HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ heading: 'Job', text: '' }] },
    });
  });

  it('reads a heading after a comment that opens inside a sentence', () => {
    const page = pageText('## Job', 'Type <!-- to open one.', '## Who gains', 'All.');

    expect(readPageFacts(page, HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ heading: 'Job' }, { heading: 'Who gains' }] },
    });
  });

  it.each([
    ['backticks', '```md', '```'],
    ['tildes', '~~~', '~~~'],
    ['a longer fence around a shorter one', '````md\n```', '````'],
    ['a fence on the line of a list item', '- ```md', '  ```'],
    ['a fence on the line of a numbered item', '10. ```md', '    ```'],
  ])('takes no heading from a block fenced with %s', (_name, open, close) => {
    const page = pageText('## Job', open, '## Not a heading', close, '## Who gains', 'All.');

    expect(readPageFacts(page, HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ heading: 'Job' }, { heading: 'Who gains' }] },
    });
  });

  it.each([
    ['a summary under it', ['# The terms', '', 'What they are.'], 'The terms', 'What they are.'],
    ['nothing under it', ['# The terms', ''], 'The terms', ''],
    ['only a comment under it', ['# The terms', '<!-- to do -->'], 'The terms', ''],
    ['only lower headings under it', ['# The terms', '### A part'], 'The terms', ''],
    ['only a second one under it', ['# The terms', '# Notes'], 'The terms', ''],
    ['only a bare one under it', ['# The terms', '#'], 'The terms', ''],
    [
      'a fenced block under it',
      ['# The terms', '```', '# A comment', '```'],
      'The terms',
      '```\n# A comment\n```',
    ],
    ['a comment above it', ['<!--', '# Draft', '-->', '', '# The terms'], 'The terms', ''],
    ['hashes at its end', ['# The terms ##'], 'The terms', ''],
    ['text above it', ['Read this.', '# The terms'], undefined, 'Read this.'],
    [
      'text after a comment above it',
      ['<!-- a --> Read this.', '# The terms'],
      undefined,
      'Read this.',
    ],
    ['a lower heading above it', ['### A part', '# The terms'], undefined, ''],
    ['no words', ['#', '', 'What they are.'], undefined, 'What they are.'],
  ])('reads a title heading with %s', (_name, lines, heading, summary) => {
    expect(readPageFacts(pageText('', ...lines, '## Job', 'Build it.'), HEADINGS)).toMatchObject({
      ok: true,
      value: { heading, summary },
    });
  });

  it('reads the opening of a page with no section, and none from inside a section', () => {
    expect(readPageFacts(pageText('# The terms', 'What they are.'), HEADINGS)).toMatchObject({
      ok: true,
      value: { heading: 'The terms', summary: 'What they are.' },
    });
    expect(readPageFacts(pageText('## Job', '# The terms', 'Text.'), HEADINGS)).toMatchObject({
      ok: true,
      value: { heading: undefined, summary: '' },
    });
  });

  it('takes any headings, and any twice, where none are given', () => {
    expect(readPageFacts(pageText('## Context', 'a', '## Context'), undefined)).toMatchObject({
      ok: true,
    });
  });

  it('counts every line, comments too, and characters as a reader does', () => {
    const rest = ['<!-- to do -->', '- one', '<!-- done -->'];

    expect(readPageFacts(pageText('## Job', 'A 🌳.', ...rest), HEADINGS)).toMatchObject({
      ok: true,
      value: { lines: 5, characters: 46 },
    });
  });

  it('counts nothing in a file that ends with its front matter', () => {
    expect(readPageFacts('', HEADINGS)).toStrictEqual({
      ok: true,
      value: { lines: 0, characters: 0, heading: undefined, summary: '', sections: [] },
    });
  });

  it('names a heading that is on no list, and one that comes twice', () => {
    const page = pageText('## Job', 'a', '## Notes', 'b', '## Job', 'c');

    expect(readPageFacts(page, HEADINGS)).toMatchObject({
      ok: false,
      error: [
        { name: 'repeated-heading', key: 'Job' },
        { name: 'unknown-heading', key: 'Notes' },
      ],
    });
  });

  it('says how to write a title when the page opens with an unknown level-two heading', () => {
    const page = pageText('', '<!-- a note -->', '## The terms', 'What they are.', '## Notes');

    expect(readPageFacts(page, HEADINGS)).toMatchObject({
      ok: false,
      error: [
        {
          key: 'The terms',
          message:
            'No plan has the heading "The terms". If it is the title of the plan, write it with one `#`.',
        },
        { key: 'Notes', message: 'No plan has the heading "Notes".' },
      ],
    });
  });

  it.each([
    ['a title', ['# The terms', '## Notes']],
    ['a known heading', ['## Job', '## Notes']],
    ['other text', ['What they are.', '## Notes']],
  ])('says nothing of the title when %s opens the page', (_name, lines) => {
    expect(readPageFacts(pageText(...lines), HEADINGS)).toMatchObject({
      ok: false,
      error: [{ key: 'Notes', message: 'No plan has the heading "Notes".' }],
    });
  });

  it.each([
    ['a fence', '```'],
    ['a fence on the line of a list item', '- ```'],
    ['a comment', '<!-- to do'],
  ])('refuses %s that is never closed, and names the line where it opened', (_name, line) => {
    const result = readPageFacts(pageText('## Job', line, '## Notes', 'Text.'), HEADINGS);

    expect(result).toMatchObject({ ok: false, error: [{ name: 'unclosed-block' }] });
    expect(result.ok ? '' : result.error[0]?.message).toMatch(/^Line 2: /u);
  });

  it('says where to close a fence that opens on the line of a list item', () => {
    const result = readPageFacts(pageText('## Job', '- ```', '  x', '```'), HEADINGS);

    expect(result.ok ? '' : result.error[0]?.message).toContain('at the indent of its item');
  });
});
