import { describe, expect, it } from 'vitest';

import { readPageFacts } from './page-facts.js';

const NOT_KNOWN =
  'No plan has the heading "Notes". What still holds of its text goes in the field, or under the heading, that the template of its level has for it, in `.agent/skills/planning/plan/assets/` of the repository that the command is run in.';
const HEADINGS = ['Job', 'Who gains'];

function pageText(...lines: readonly string[]): string {
  return `${lines.join('\n')}\n`;
}

/** Each fault of a page, by its name and the line that its message opens with. */
function linesRefused(page: string): readonly (readonly string[])[] {
  const result = readPageFacts(page, HEADINGS);
  return result.ok
    ? []
    : result.error.map(({ name, message }) => [name, message.slice(0, message.indexOf(':'))]);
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
});

describe('readPageFacts, on the rows of a table', () => {
  it.each([
    ['one cell over', ['| a | b |', '| - | - |', '| c | d |', '| e | f | log |'], 5],
    ['a cell over, with no bar at its ends', ['a | b', '--- | ---', 'c | d | log'], 4],
    ['an empty cell over', ['| a | b |', '| - | - |', '| c | d | |'], 4],
    ['two cells over, of which one is empty', ['| a |', '| - |', '| c | | log |'], 4],
    ['a cell over, in a quotation', ['> | a |', '> | - |', '> | c | log |'], 4],
    ['a cell over, in a list', ['- | a |', '  | - |', '  | c | log |'], 4],
    ['a bar in code, which parts two cells', ['| a |', '| - |', '| `c|d` |'], 4],
  ])('refuses a row with %s, and names its line', (_name, lines, line) => {
    expect(linesRefused(pageText('## Job', ...lines))).toStrictEqual([
      ['long-row', `Line ${line}`],
    ]);
  });

  it.each([
    ['as many cells as the header', ['| a | b |', '| - | - |', '| c | d |', '| | |']],
    ['fewer cells than the header', ['| a | b |', '| - | - |', '| c |', '|', 'd']],
    ['a last cell that is empty', ['a | b', '--- | ---', 'c |', '| d | |']],
    ['a bar that is text', ['| a |', '| - |', String.raw`| c \| d |`]],
    ['empty cells alone, in a quotation', ['> | a | b |', '> | - | - |', '> | | |']],
    ['a row that is code', ['```', '| a |', '| - |', '| c | d |', '```']],
  ])('takes %s', (_name, lines) => {
    expect(linesRefused(pageText('## Job', ...lines))).toStrictEqual([]);
  });

  it('says what to do with the cells that are over', () => {
    const result = readPageFacts(pageText('| a |', '| - |', '| b | c |'), HEADINGS);

    expect(result.ok ? '' : result.error[0]?.message).toContain('Take them out, or give');
  });

  it('takes a long row in the page of another file', () => {
    expect(readPageFacts(pageText('| a |', '| - |', '| b | c |'), undefined).ok).toBe(true);
  });
});

describe('readPageFacts, on HTML and lines across the page', () => {
  it.each([
    ['a heading', '<h2>Notes</h2>'],
    ['a break of a line', '<br>'],
    ['words in a tag', '<p>Build it.</p>'],
    ['words in a tag, in a list', '- <p>Build it.</p>'],
    ['words that are hidden', '<p hidden>x</p>'],
    ['a style', '<style>a{}</style>'],
    ['a script', '<script>progress</script>'],
    ['an instruction', '<?log done?>'],
    ['a tag that is never closed', '<div'],
    ['a tag inside a sentence', 'Build <b>it</b>.'],
    ['a tag inside a link', '[Build <b>it</b>](a.md)'],
    ['a tag inside a table', '| Build <b>it</b> |\n| - |'],
    ['a tag inside a lower heading', '### Build <b>it</b>'],
    ['a tag after a comment', '<!-- a --> <p>Build it.</p>'],
    ['a tag cut short after a comment', '<!-- a --> <p hidden'],
  ])('refuses HTML that is %s, and names its line once', (_name, line) => {
    const page = pageText('## Job', 'Build it.', '', line, '', '### A part');

    expect(linesRefused(page)).toStrictEqual([['raw-html', 'Line 4']]);
  });

  it('refuses an instruction that is never closed and hides the heading after it', () => {
    expect(linesRefused(pageText('## Job', '<?', '## Who gains'))).toStrictEqual([
      ['raw-html', 'Line 2'],
    ]);
  });

  it.each([
    ['in a paragraph', ['a', 'b', 'c <h2>Notes</h2>'], 3],
    ['after code and a link over two lines', ['`<b>', '<i>` [a](b', '"c") <br>'], 3],
    ['in a quotation', ['> a', '> b <br>'], 2],
    ['after a comment over two lines', ['<!-- a', '--> <br>'], 2],
  ])('names the very line of a tag %s', (_name, lines, line) => {
    expect(linesRefused(pageText(...lines))).toStrictEqual([['raw-html', `Line ${line}`]]);
  });

  it('says to move a comment that makes HTML of the code after it', () => {
    const result = readPageFacts(pageText('<!-- a --> Write `<h2>`.'), HEADINGS);

    expect(result.ok ? '' : result.error[0]?.message).toContain('a line of its own');
  });

  it.each([
    ['in backticks', ['Write `<h2>` here.'], HEADINGS],
    ['in a fenced block', ['```html', '<p>x</p>', '```'], HEADINGS],
    ['in a comment', ['Build it. <!-- <h2>Notes</h2> -->'], HEADINGS],
    ['in the page of another file', ['<h2>Notes</h2>', '', 'a <br>'], undefined],
  ])('takes HTML %s', (_name, lines, headings) => {
    expect(readPageFacts(pageText('## Job', '', ...lines), headings).ok).toBe(true);
  });

  it.each([
    ['an address', '<https://example.org>'],
    ['the signs for less and more', '1 < 2, and 3 > 2'],
  ])('takes %s for no HTML', (_name, line) => {
    expect(readPageFacts(pageText('## Job', '', line), HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ text: line }] },
    });
  });

  it.each([
    ['at the end of a line', ['Build it. <!-- log: done step 1 -->'], 'Build it.'],
    ['at the start of a line', ['<!-- a --> Build it.'], 'Build it.'],
    ['at the start of an item', ['- <!-- a --> Build it.'], '- Build it.'],
    ['in an item', ['- Build it. <!-- a -->', '- Test it.'], '- Build it.\n- Test it.'],
    ['in a quotation', ['> Build it. <!-- a -->'], '> Build it.'],
    ['in a lower heading', ['### A part <!-- a -->', 'Build it.'], '### A part\nBuild it.'],
    ['over several lines', ['Build <!-- a', 'b', 'c --> it.'], 'Build\nit.'],
    ['after the same in code', ['`<!-- a -->` <!-- a --> b'], '`<!-- a -->`  b'],
    [
      'in a cell, after the same in code',
      ['| `<!-- a -->` | <!-- a --> b \\| c |', '| - | - |'],
      '| `<!-- a -->` | b \\| c |\n| - | - |',
    ],
    ['with a bar in it, in a cell', ['| b <!-- a \\| c --> |', '| - |'], '| b |\n| - |'],
  ])('leaves a comment out of the text of a section, %s', (_name, lines, text) => {
    expect(readPageFacts(pageText('## Job', '', ...lines), HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ text }], comments: 1 },
    });
  });

  it.each([
    ['a section', ['## Job', 'Build it.', '---'], 3],
    ['a title', ['# The terms', '', 'Build it.', '==='], 4],
  ])('says how to part text from the line that makes it %s', (_name, lines, line) => {
    const result = readPageFacts(pageText(...lines), HEADINGS);
    const message = result.ok ? '' : result.error[0]?.message;

    expect(message).toContain(`Line ${line} makes a heading of the text above it.`);
    expect(message).toContain('leave a blank line between them');
  });

  it('takes a line across the page that a blank line parts from the text', () => {
    expect(readPageFacts(pageText('## Job', 'Build it.', '', '---'), HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ heading: 'Job' }] },
    });
  });
});

describe('readPageFacts, on what a page holds', () => {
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
    ['a sentence', 'It is there [x].', 1],
    ['a table', '| Job | Done |\n| --- | --- |\n| One | [x] |\n| Two | [X] |', 2],
    ['a heading', '### Done [x]', 1],
    ['one character', 'The list ☑ and the sign ✅', 2],
    ['bold type', 'It is there [**x**].', 1],
    ['a link of that name', 'As [x](https://example.org/x) says.', 0],
    ['code', '    - [x] Done', 0],
    ['code in a sentence', 'The first is `[x]`, and the next [`x`].', 0],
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
        forms: { title: '', summary: '', sections: [] },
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

  it.each([
    ['The change wanted', 'under `## Impact`'],
    ['For whom', 'under `## Who gains`'],
    ['How it would be seen', 'in the `shows` of a proof of its `criteria`'],
  ])('says of an old heading where its text goes: %s', (heading, place) => {
    const result = readPageFacts(pageText('## Job', 'a', `## ${heading}`, 'b'), HEADINGS);
    const message = result.ok ? '' : result.error[0]?.message;

    expect(message).toContain(place);
    expect(message).toContain('.agent/skills/planning/plan/assets/');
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
        { key: 'Notes', message: NOT_KNOWN },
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
      error: [{ key: 'Notes', message: NOT_KNOWN }],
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

const formsOf = (...lines: readonly string[]): unknown => {
  const result = readPageFacts(pageText(...lines), HEADINGS);
  return result.ok ? result.value.forms : result.error;
};

describe('readPageFacts, on the form of what a reader sees', () => {
  it('keeps apart the title, what stands under it, and each section with its heading', () => {
    expect(formsOf('# T', '', 'a', '', '## Job', '', '- b')).toStrictEqual({
      title: '[["heading_open","h1",[]],["text","T"],["heading_close","h1",[]]]',
      summary: '[["paragraph_open","p",[]],["text","a"],["paragraph_close","p",[]]]',
      sections: [
        {
          heading: 'Job',
          form: JSON.stringify([
            ['heading_open', 'h2', []],
            ['text', 'Job'],
            ['heading_close', 'h2', []],
            ['bullet_list_open'],
            ['item'],
            ['paragraph_open', 'p', []],
            ['text', 'b'],
            ['paragraph_close', 'p', []],
            ['list_item_close', 'li', []],
            ['bullet_list_close'],
          ]),
        },
      ],
    });
  });

  it('says of a section in a quotation that it stands in one', () => {
    expect(formsOf('> ## Job', '>', '> b')).not.toStrictEqual(formsOf('## Job', '', 'b'));
  });

  it('gives a heading that is not the title to what stands above the first section', () => {
    expect(formsOf('a', '', '# T')).toMatchObject({ title: '' });
    expect(formsOf('a', '', '# T')).not.toStrictEqual(formsOf('a', '', '# U'));
  });
});
