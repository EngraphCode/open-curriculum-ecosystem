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
    ['text straight under a comment', ['<!--', 'to do -->', 'Build it.'], 'Build it.'],
    ['a fenced block alone', ['```', '### not a heading', '```'], '```\n### not a heading\n```'],
  ])('gives the text of a section that holds %s', (_name, lines, text) => {
    expect(readPageFacts(pageText('## Job', ...lines), HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ text }] },
    });
  });

  it.each([
    ['nothing that is shown', ['&nbsp;', '', '***', '', '&#8203;', '']],
    ['the definition of a link', ['[a]: https://example.org']],
    ['a letter that nobody sees', ['\u3164\u200B']],
    ['a picture', ['![Build it.](a.png)']],
  ])('calls a section empty that holds only %s', (_name, lines) => {
    expect(readPageFacts(pageText('## Job', '', ...lines), HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ text: '' }] },
    });
  });

  it('gives the text of a section whose words stand in a table alone', () => {
    const page = pageText('## Job', '', '| - |', '| - |', '| Build it. |');

    expect(readPageFacts(page, HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ text: '| - |\n| - |\n| Build it. |' }] },
    });
  });

  it.each([
    ['a break of a line', '<br>', ''],
    ['a hard space in a tag', '<p class="a">&nbsp;</p>', ''],
    ['words in a tag', '<p>Build it.</p>', '<p>Build it.</p>'],
  ])('gives the text of a section whose HTML is %s', (_name, line, text) => {
    expect(readPageFacts(pageText('## Job', '', line), HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ text }] },
    });
  });

  it('takes no heading from inside a tag, where Markdown shows it as text', () => {
    const page = pageText('<div>', '## Job', 'Build it.', '</div>', '', '## Who gains', 'All.');

    expect(readPageFacts(page, HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ heading: 'Who gains' }] },
    });
  });

  it.each([
    ['on a line of its own', '<h2>Notes</h2>'],
    ['with a class', '<H1 class="a">Notes</H1>'],
    ['inside a sentence', 'Text <h2>Notes</h2>'],
    ['inside another tag', '<div><h2>Notes</h2></div>'],
  ])('refuses a heading in HTML %s, and names its line', (_name, line) => {
    const result = readPageFacts(pageText('## Job', 'Build it.', '', line), HEADINGS);

    expect(result).toMatchObject({ ok: false, error: [{ name: 'unknown-heading' }] });
    expect(result.ok ? '' : result.error[0]?.message).toMatch(/^Line 4: /u);
  });

  it.each([
    ['in code', 'Write `<h2>` here.', HEADINGS],
    ['in a comment', 'Build it. <!-- <h2>Notes</h2> -->', HEADINGS],
    ['of a lower level', '<h3>A part</h3>', HEADINGS],
    ['in the page of another file', '<h2>Notes</h2>', undefined],
  ])('takes a heading in HTML %s', (_name, line, headings) => {
    expect(readPageFacts(pageText('## Job', line), headings).ok).toBe(true);
  });

  it.each([
    ['a comment', ['<!-- one -->'], 1],
    ['two on a line, and text', ['<!-- one --> Build it. <!-- two -->'], 2],
    ['one inside a sentence', ['Build it. <!-- one -->'], 1],
    ['one in code', ['Write `<!-- one -->` here.'], 0],
  ])('counts the comments of a page that holds %s', (_name, lines, comments) => {
    expect(readPageFacts(pageText('## Job', ...lines), HEADINGS)).toMatchObject({
      ok: true,
      value: { comments },
    });
  });

  it.each([
    ['a list', '- [x] Done', 1],
    ['a numbered list', '1. [X] Done', 1],
    ['a list with more space', '-   [x] Done', 1],
    ['a list in a quotation', '> - [x] Done', 1],
    ['a list, not ticked', '- [ ] Not done', 0],
    ['no list', 'The box [x] is an example.', 0],
    ['code', '    - [x] Done', 0],
  ])('counts a ticked box in %s', (_name, line, tickedBoxes) => {
    expect(readPageFacts(pageText('## Job', '', line), HEADINGS)).toMatchObject({
      ok: true,
      value: { tickedBoxes },
    });
  });

  it.each([
    ['a space before it', [' ## Job']],
    ['a tab after it', ['##\tJob']],
    ['hashes at its end', ['## Job ##']],
    ['a line under it', ['Job', '---']],
    ['a part in bold', ['## **Job**']],
    ['a quotation around it', ['> ## Job', '']],
  ])('reads a heading with %s as Markdown does', (_name, lines) => {
    expect(readPageFacts(pageText(...lines, 'Build it.'), HEADINGS)).toMatchObject({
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
    ['a fence on the line of a list item', '- ```md', '  ```', '  '],
    ['a fence on the line of a numbered item', '10. ```md', '    ```', '    '],
  ])('takes no heading from a block fenced with %s', (_name, open, close, indent = '') => {
    const inside = `${indent}## Not a heading`;
    const page = pageText('## Job', open, inside, close, '## Who gains', 'All.');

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
    ['no letter that is seen', ['# \u2060', '', 'What they are.'], undefined, 'What they are.'],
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
});

describe('readPageFacts, on counts and faults', () => {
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
      value: {
        lines: 0,
        characters: 0,
        heading: undefined,
        summary: '',
        sections: [],
        comments: 0,
        tickedBoxes: 0,
      },
    });
  });

  it('refuses a second heading of the first level, and names its line', () => {
    const page = pageText('# The terms', '', 'What they are.', '', '# Notes', '', '## Job', 'a');
    const result = readPageFacts(page, HEADINGS);

    expect(result).toMatchObject({
      ok: false,
      error: [{ name: 'repeated-heading', key: 'Notes' }],
    });
    expect(result.ok ? '' : result.error[0]?.message).toMatch(/^Line 5: /u);
    expect(readPageFacts(page, undefined).ok).toBe(true);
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

    const faults = result.ok ? [] : result.error.filter(({ name }) => name === 'unclosed-block');
    expect(faults.map(({ message }) => message.split(':', 1))).toStrictEqual([['Line 2']]);
  });

  it('says where to close a fence that opens on the line of a list item', () => {
    const result = readPageFacts(pageText('## Job', '- ```', '  x', '```'), HEADINGS);

    expect(result.ok ? '' : result.error[0]?.message).toContain('at the indent of its item');
  });
});
