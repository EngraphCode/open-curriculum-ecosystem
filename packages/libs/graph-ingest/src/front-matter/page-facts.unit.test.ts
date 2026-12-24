import { describe, expect, it } from 'vitest';

import { readPageFacts } from './page-facts.js';

const HEADINGS = ['Job', 'Who gains', 'Generated'];

function pageText(...lines: readonly string[]): string {
  return `${lines.join('\n')}\n`;
}

/** The facts of a page that is expected to have no fault. */
function digestOf(page: string): string | undefined {
  const result = readPageFacts(page, HEADINGS);
  expect(result.ok ? [] : result.error).toStrictEqual([]);
  return result.ok ? result.value.sections[0]?.digest : undefined;
}

describe('readPageFacts', () => {
  it('gives each level-two heading in order, and whether its section is empty', () => {
    const page = pageText('## Job', '', 'Build it.', '', '### A part', '', '## Who gains', '');

    expect(readPageFacts(page, HEADINGS)).toMatchObject({
      ok: true,
      value: {
        sections: [
          { heading: 'Job', empty: false },
          { heading: 'Who gains', empty: true },
        ],
      },
    });
  });

  it.each([
    ['lower headings', ['### A part', '', '#### Smaller']],
    ['a comment', ['<!-- to do -->']],
    ['a comment over several lines', ['<!--', 'to do', '-->', '']],
    ['a generated list with nothing in it', ['<!-- generated:start -->', '<!-- generated:end -->']],
  ])('calls a section empty that holds only %s', (_name, lines) => {
    expect(readPageFacts(pageText('## Job', ...lines), HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ empty: true }] },
    });
  });

  it.each([
    ['text beside a comment', ['<!-- to do --> Build it.']],
    ['a fenced block alone', ['```', '### not a heading', '```']],
    ['a generated list', ['<!-- generated:start -->', '- one', '<!-- generated:end -->']],
  ])('calls a section filled that holds %s', (_name, lines) => {
    expect(readPageFacts(pageText('## Job', ...lines), HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ empty: false }] },
    });
  });

  it.each([
    ['a space before it', ' ## Job'],
    ['a tab after it', '##\tJob'],
    ['hashes at its end', '## Job ##'],
  ])('reads a heading with %s as Markdown does', (_name, line) => {
    expect(readPageFacts(pageText(line, 'Build it.'), HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ heading: 'Job', empty: false }] },
    });
  });

  it('calls a section empty that holds a heading in a comment alone', () => {
    const page = pageText('## Job', '<!--', '## Who gains', '### All -->');

    expect(readPageFacts(page, HEADINGS)).toMatchObject({
      ok: true,
      value: { sections: [{ heading: 'Job', empty: true }] },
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

  it('gives one digest to a text whose white space alone differs, and another to another text', () => {
    const digest = digestOf(pageText('## Job', 'Build it  now.'));

    expect(digest).toMatch(/^[0-9a-f]{64}$/u);
    expect(digestOf(pageText('## Job', '', 'Build', 'it now.', ''))).toBe(digest);
    expect(digestOf(pageText('## Job', 'Build it later.'))).not.toBe(digest);
  });

  it('counts lines, and characters as a reader does, without a generated list', () => {
    const list = ['<!-- generated:start -->', '- one', '<!--Generated:END by plans-->'];
    const counted = readPageFacts(pageText('## Job', 'A 🌳.'), HEADINGS);

    expect(counted).toMatchObject({ ok: true, value: { lines: 2, characters: 11 } });
    expect(readPageFacts(pageText('## Job', 'A 🌳.', ...list), HEADINGS)).toStrictEqual(counted);
  });

  it('counts nothing in a file that ends with its front matter', () => {
    expect(readPageFacts('', HEADINGS)).toStrictEqual({
      ok: true,
      value: { lines: 0, characters: 0, sections: [] },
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

  it.each([
    ['a fence', '```'],
    ['a fence on the line of a list item', '- ```'],
    ['a comment', '<!-- to do'],
  ])('refuses %s that is never closed, and names the line where it opened', (_name, line) => {
    const result = readPageFacts(pageText('## Job', line, '## Notes', 'Text.'), HEADINGS);

    expect(result).toMatchObject({ ok: false, error: [{ name: 'unclosed-marker' }] });
    expect(result.ok ? '' : result.error[0]?.message).toMatch(/^Line 2: /u);
  });

  it('says where to close a fence that opens on the line of a list item', () => {
    const result = readPageFacts(pageText('## Job', '- ```', '  x', '```'), HEADINGS);

    expect(result.ok ? '' : result.error[0]?.message).toContain('at the indent of its item');
  });

  it('refuses a heading in a generated list, though a page may have it', () => {
    const list = ['<!-- generated:start -->', '## Who gains', '- one', '<!-- generated:end -->'];
    const result = readPageFacts(pageText('## Job', ...list), HEADINGS);

    expect(result).toMatchObject({
      ok: false,
      error: [{ name: 'unknown-heading', key: 'Who gains' }],
    });
    expect(result.ok ? '' : result.error[0]?.message).toContain('start marker');
  });

  it.each([
    ['that is never ended', ['<!-- generated:start -->', '- one']],
    ['that is never started', ['- one', '<!-- generated:end -->']],
    ['inside another', ['<!-- generated:start -->', '<!-- generated:start -->']],
    ['that is never ended, above a heading', ['<!-- generated:start -->', '## Job']],
  ])('refuses a generated list %s', (_name, lines) => {
    expect(readPageFacts(pageText('## Generated', ...lines), HEADINGS)).toMatchObject({
      ok: false,
      error: [{ name: 'unclosed-marker' }],
    });
  });
});
