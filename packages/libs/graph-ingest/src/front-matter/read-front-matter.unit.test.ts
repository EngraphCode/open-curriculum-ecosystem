import { describe, expect, it } from 'vitest';

import { readFrontMatter } from './read-front-matter.js';

const HEADINGS = ['Job', 'Who gains'];

/** A file that holds the given lines of front matter, and a page. */
function planText(...lines: readonly string[]): string {
  return ['---', ...lines, '---', '', '## Job', '', 'Text.', ''].join('\n');
}

describe('readFrontMatter', () => {
  it('gives the fields with their lines, and the facts of the page after them', () => {
    const result = readFrontMatter(planText('title: One', 'proofs:', '  - kind: test'), HEADINGS);

    expect(result).toMatchObject({
      ok: true,
      value: {
        frontMatter: {
          kind: 'map',
          fields: [
            { key: 'title', line: 2, value: { kind: 'scalar', value: 'One' } },
            {
              key: 'proofs',
              line: 3,
              value: {
                kind: 'list',
                items: [
                  {
                    kind: 'map',
                    fields: [{ key: 'kind', line: 4, value: { kind: 'scalar', value: 'test' } }],
                  },
                ],
              },
            },
          ],
        },
        page: { lines: 4, sections: [{ heading: 'Job', text: 'Text.' }] },
      },
    });
  });

  it('reads one text the same with either line ending', () => {
    const text = planText('title: One', 'number: 4');

    expect(readFrontMatter(text.replaceAll('\n', '\r\n'), HEADINGS)).toStrictEqual(
      readFrontMatter(text, HEADINGS),
    );
  });

  it.each([
    ['a date', '2026-12-20', '2026-12-20'],
    ['a time', '2026-12-20T13:21:47Z', '2026-12-20T13:21:47Z'],
    ['yes', 'yes', 'yes'],
    ['a number in quotes', '"007"', '007'],
    ['a boolean', 'True', true],
    ['a whole number', '8', 8],
    ['a fraction', '8.5', 8.5],
  ])('keeps %s as it was meant', (_name, typed, value) => {
    expect(readFrontMatter(planText(`field: ${typed}`), HEADINGS)).toMatchObject({
      ok: true,
      value: { frontMatter: { fields: [{ value: { kind: 'scalar', value } }] } },
    });
  });

  it.each([
    ['a page alone', '## Job\n\nText.\n'],
    ['an empty file', ''],
    ['nothing between the marks', planText()],
    ['a comment alone between the marks', planText('# to do')],
  ])('refuses %s as no-front-matter', (_name, text) => {
    expect(readFrontMatter(text, HEADINGS)).toMatchObject({
      ok: false,
      error: [{ name: 'no-front-matter' }],
    });
  });

  it.each([
    ['no closing mark', '---\ntitle: One\n'],
    ['a list at the root', planText('- One')],
    ['text at the root', planText('One')],
    ['broken YAML', planText('title: One: two')],
    ['a second document', planText('title: One', '...', 'title: Two')],
    ['a directive', planText('%YAML 1.1', 'title: yes')],
    ['an unknown tag', planText('title: !!js/function "x"')],
    ['a key that is a list', planText('? [a]', ': One')],
    ['a key that is empty', planText(': One')],
    ['nesting too deep to read', planText(`title: ${'['.repeat(5000)}${']'.repeat(5000)}`)],
  ])('refuses %s as bad-front-matter', (_name, text) => {
    expect(readFrontMatter(text, HEADINGS)).toMatchObject({
      ok: false,
      error: [{ name: 'bad-front-matter' }],
    });
  });

  it('keeps a comment on a line of its own, or after a value in quotes, out of the values', () => {
    const lines = [
      '# one',
      'title: One',
      '  # two',
      'number: 8',
      'agent: "A #1" # three',
      'to: a#b',
    ];

    expect(readFrontMatter(planText(...lines), HEADINGS)).toMatchObject({
      ok: true,
      value: {
        frontMatter: {
          fields: [
            { key: 'title', value: { value: 'One' } },
            { key: 'number', value: { value: 8 } },
            { key: 'agent', value: { value: 'A #1' } },
            { key: 'to', value: { value: 'a#b' } },
          ],
        },
      },
    });
  });

  it.each([
    ['text cut short by a comment', 'title: Mend issue #12', '"#"'],
    ['a text that YAML splits at its colon', 'title: Search: the plan', 'in quotes'],
    ['a number typed with more than it needs', 'number: 8.0', 'write 8, or put it in quotes'],
    ['a number that has no such form', 'number: 1e-7', 'write a shorter one, or put it in quotes'],
    ['a number with a note beside it', 'number: 8 # a guess', 'take the comment out'],
    ['a value typed as null', 'called_by: null', 'null is written there'],
  ])('says how to mend %s', (_name, line, advice) => {
    const result = readFrontMatter(planText(line), HEADINGS);

    expect(result.ok ? '' : result.error[0]?.message).toContain(advice);
  });

  it.each([
    ['a tab', 'agreed:\n\tat: a'],
    ['a wrong indent', 'agreed:\n  at: a\n where: b'],
  ])('gives no advice on quotes for %s', (_name, lines) => {
    const result = readFrontMatter(planText(lines), HEADINGS);

    expect(result).toMatchObject({ ok: false, error: [{ name: 'bad-front-matter' }] });
    expect(result.ok ? '' : result.error[0]?.message).not.toContain('quotes');
  });

  it.each([
    ['on the last line of a text', ['title: merged in', '  #518'], 'title', 3],
    ['on the first line of a text', ['title: #12 is mended', '  and more'], 'title', 2],
    ['on the opening line of a block of text', ['title: | #12', '  is mended'], 'title', 2],
    ['at the left margin', ['title: merged in', '#518', 'number: 8'], 'title', 3],
    [
      'after other fields',
      ['type: Plan', 'state: live', 'title: merged in', '  #518', 'number: 8'],
      'title',
      5,
    ],
    ['between two items of a list', ['advances:', '  - one', '  #c1', '  - two'], 'advances', 4],
  ])('refuses text that starts with "#" %s', (_name, lines, key, line) => {
    const result = readFrontMatter(planText(...lines), HEADINGS);

    expect(result).toMatchObject({ ok: false, error: [{ name: 'bad-value', key }] });
    expect(result.ok ? '' : result.error[0]?.message).toContain(`Line ${line}: ${key} `);
  });

  it('keeps a "#" that is inside a text', () => {
    const lines = ['title: "merged in', '  #518"', 'result: |', '  #518 is merged'];

    expect(readFrontMatter(planText(...lines), HEADINGS)).toMatchObject({
      ok: true,
      value: {
        frontMatter: {
          fields: [
            { value: { value: 'merged in #518' } },
            { value: { value: '#518 is merged\n' } },
          ],
        },
      },
    });
  });

  it('gives a fault in a list the line of the value, and not of the field', () => {
    const result = readFrontMatter(planText('advances:', '  - one', '  - two #c1'), HEADINGS);

    expect(result.ok ? '' : result.error[0]?.message).toMatch(/^Line 4: advances /u);
  });

  it('names the line of broken YAML and does not quote it', () => {
    const text = planText('title: One', 'secret: a: b');
    const result = readFrontMatter(text, HEADINGS);
    const [fault] = result.ok ? [] : result.error;

    expect(fault?.message).toContain('Line 3');
    expect(fault?.message).not.toContain('secret');
    expect(fault?.cause).toBeInstanceOf(Error);
  });

  it.each([
    ['at the top', planText('title: One', 'title: Two'), 'title'],
    ['nested', planText('agreed:', '  at: a', '  at: b'), 'at'],
  ])('names a key typed twice %s', (_name, text, key) => {
    expect(readFrontMatter(text, HEADINGS)).toMatchObject({
      ok: false,
      error: [{ name: 'bad-front-matter', key }],
    });
  });

  it.each([
    'page',
    'lines',
    'characters',
    'page_heading',
    'page_summary',
    'front_matter_characters',
    'front_matter_comments',
    'ticked_boxes',
    'id_before',
    'read_from',
    'file_path',
  ])('refuses %s, which only the program adds, at any depth', (key) => {
    const fault = { ok: false, error: [{ name: 'program-key', key }] };

    expect(readFrontMatter(planText(`${key}: 1`), HEADINGS)).toMatchObject(fault);
    expect(readFrontMatter(planText('criteria:', `  - ${key}: 1`), HEADINGS)).toMatchObject(fault);
  });

  it('refuses a heading of the page typed as a field, at any depth', () => {
    const fault = { ok: false, error: [{ name: 'heading-as-field', key: 'Who gains' }] };

    expect(readFrontMatter(planText('Who gains: All'), HEADINGS)).toMatchObject(fault);
    expect(readFrontMatter(planText('criteria:', '  - Who gains: All'), HEADINGS)).toMatchObject(
      fault,
    );
  });

  it.each(['ex:foo', '@context', '@reverse', '__proto__'])(
    'refuses the key %s, which the JSON-LD processor would let through, at any depth',
    (key) => {
      const fault = { ok: false, error: [{ name: 'unknown-key', key }] };

      expect(readFrontMatter(planText(`"${key}":`, '  a: b'), HEADINGS)).toMatchObject(fault);
      expect(readFrontMatter(planText('criteria:', `  - "${key}": 1`), HEADINGS)).toMatchObject(
        fault,
      );
    },
  );

  it.each([
    ['left empty', 'closed:', 'closed'],
    ['left empty as a tilde', 'closed: ~', 'closed'],
    ['that is empty text', 'serves: ""', 'serves'],
    ['that is blank text', 'serves: "  "', 'serves'],
    ['left empty in a list', 'advances: [one, ~]', 'advances'],
    ['left empty in a nested field', 'criteria:\n  - text:', 'text'],
    ['that loses its zeros as a number', 'agent: 007', 'agent'],
    ['that is too large a number', 'agent: 57e10234', 'agent'],
    ['that loses its last digits as a number', 'agent: 12345678901234567890', 'agent'],
    ['that would become nought', 'agent: 1e-7', 'agent'],
    ['that has more digits than are kept', 'agent: 0.30000000000000004', 'agent'],
    ['whose text after "#" would be lost', 'title: Mend issue #12', 'title'],
    ['whose whole text would be lost', 'title: #12 is mended', 'title'],
    ['whose first word would be lost as an anchor', 'title: &Co rules', 'title'],
    ['whose first word would be lost as a tag', 'title: ! rules', 'title'],
    ['whose key would lose its first word', '&Co title: rules', 'title'],
    ['that is no text, number or boolean', 'agent: !!binary aGk=', 'agent'],
  ])('refuses a value %s', (_name, line, key) => {
    expect(readFrontMatter(planText(line), HEADINGS)).toMatchObject({
      ok: false,
      error: [{ name: 'bad-value', key }],
    });
  });

  it('refuses an alias, at the line where it stands', () => {
    const result = readFrontMatter(planText('title: &one One', 'other: *one'), HEADINGS);

    expect(result).toMatchObject({
      ok: false,
      error: [
        { name: 'bad-value', key: 'title' },
        { name: 'bad-value', key: 'other' },
      ],
    });
  });

  it('gives a fence that is never closed the line of the file where it opened', () => {
    const text = ['---', 'title: One', '---', '', '## Job', '```', 'Text.', ''].join('\n');
    const result = readFrontMatter(text, HEADINGS);

    expect(result.ok ? '' : result.error[0]?.message).toMatch(/^Line 6: /u);
  });

  it('gives every fault of the keys and the values at once', () => {
    const text = planText('page: 1', 'Job: Build', 'closed:');

    expect(readFrontMatter(text, HEADINGS)).toMatchObject({
      ok: false,
      error: [{ name: 'program-key' }, { name: 'heading-as-field' }, { name: 'bad-value' }],
    });
  });
});

/** The faults of some front matter, each by its name, its key and its message. */
function faultsOf(...lines: readonly string[]): readonly (readonly (string | undefined)[])[] {
  const result = readFrontMatter(planText(...lines), HEADINGS);
  return result.ok ? [] : result.error.map(({ name, key, message }) => [name, key, message]);
}

describe('readFrontMatter, on YAML that a plan does not use', () => {
  it.each([
    ['at the top', ['title: One', '<<: { number: 8 }']],
    ['in a part', ['agreed:', '  <<: 8', '  at: a']],
  ])('refuses a merge key %s, and says to write the fields out', (_name, lines) => {
    expect(faultsOf(...lines)).toStrictEqual([
      [
        'unknown-key',
        '<<',
        expect.stringMatching(/^Line 3: << is a merge key .*write out each field here/u),
      ],
    ]);
  });

  it.each([
    ['three dots', ['title: One', '...', 'number: 8'], 3],
    ['three dots, with a space between', ['title: One', '...', '', '', 'number: 8'], 3],
    ['three dashes and more', ['title: One', 'number: 8', '--- # more', 'state: live'], 4],
    ['the first mark of two', ['title: "..."', '...', 'number: 8', '...', 'state: live'], 3],
  ])('refuses fields after %s, and names the line of the mark', (_name, lines, line) => {
    const [[name, , message] = []] = faultsOf(...lines);

    expect(name).toBe('bad-front-matter');
    expect(message).toMatch(new RegExp(`^Line ${line}: .*Take that line out`, 'u'));
    expect(message).not.toContain('quotes');
  });

  it('takes three dots inside a text', () => {
    expect(
      faultsOf('title: "..and so on..."', 'why: |', '  One.', '  ...', '  Two.'),
    ).toStrictEqual([]);
  });

  it.each([
    ['of a field', ['title: One', 'agreed: { at: a }'], 'agreed', 3],
    ['in a list', ['criteria:', '  - text: One', '  - { text: Two }'], 'criteria', 4],
    ['in a list in brackets', ['criteria: [{ text: One }]'], 'criteria', 2],
    ['without brackets of its own', ['criteria: [text: One]'], 'criteria', 2],
    ['that is empty', ['agreed: {}'], 'agreed', 2],
  ])('refuses a map in curly brackets %s', (_name, lines, key, line) => {
    expect(faultsOf(...lines)).toStrictEqual([
      [
        'bad-front-matter',
        key,
        expect.stringMatching(new RegExp(`^Line ${line}: ${key} .*a line of its own`, 'u')),
      ],
    ]);
  });

  it('refuses front matter that is one map in curly brackets', () => {
    expect(faultsOf('# all', '{ title: One, number: 8 }')).toStrictEqual([
      ['bad-front-matter', undefined, expect.stringMatching(/^Line 3: .*a line of its own/u)],
    ]);
  });

  it('takes a curly bracket in a text, and a list in square brackets', () => {
    expect(faultsOf('title: "{ One }"', 'why: One {two}', 'themes: [a, b]')).toStrictEqual([]);
  });
});

describe('readFrontMatter, on a text that shows no letter and no digit', () => {
  it.each([
    ['a space that nobody sees', String.raw`title: "\u200b"`],
    ['a letter that nobody sees', String.raw`title: "\u3164"`],
    ['a full stop', 'title: .'],
    ['dashes', 'title: "--"'],
  ])('refuses %s, and says to write words', (_name, line) => {
    expect(faultsOf('number: 8', line)).toStrictEqual([
      ['bad-value', 'title', expect.stringMatching(/^Line 3: title .*write it in words/u)],
    ]);
  });

  it('refuses one in a list, at its own line', () => {
    expect(faultsOf('advances:', '  - one', '  - "?"')).toStrictEqual([
      ['bad-value', 'advances', expect.stringMatching(/^Line 4: /u)],
    ]);
  });

  it.each([
    ['a digit', '"8"'],
    ['a letter of another alphabet', 'σ'],
    ['a letter with marks about it', '"(a)"'],
  ])('takes %s', (_name, value) => {
    expect(faultsOf(`title: ${value}`)).toStrictEqual([]);
  });
});

describe('readFrontMatter, on comments', () => {
  it('counts the comments of the front matter apart from those of the page', () => {
    const text = planText('# one', 'title: "a # b" # two', 'why: |', '  # text', '  more');

    expect(readFrontMatter(`${text}\n<!-- three -->\n`, HEADINGS)).toMatchObject({
      ok: true,
      value: { frontMatterComments: 2, page: { comments: 1 } },
    });
  });
});

describe('readFrontMatter, on a `---` after the front matter', () => {
  it.each([
    ['with other fields', '---\ntitle: One\n---\n---\nclosed: true\n---\n', 4],
    ['after empty lines', '---\ntitle: One\n---\n\n  \n---\nclosed: true\n---\n', 6],
    ['that is the first pasted again', '---\ntitle: One\n---\n---\ntitle: One\n---\n', 4],
  ])('refuses a second front matter %s, and says where and what to do', (_name, start, line) => {
    const result = readFrontMatter(`${start}\n## Job\n\nText.\n`, HEADINGS);

    expect(result).toMatchObject({ ok: false, error: [{ name: 'second-front-matter' }] });
    const message = result.ok ? '' : result.error[0]?.message;
    expect(message).toContain(`Line ${line}: `);
    expect(message).toContain('into the one front matter at the top');
  });

  it('accepts a line across the page further down', () => {
    const text = ['---', 'title: One', '---', '## Job', 'Text.', '', '---', 'More.'].join('\n');

    expect(readFrontMatter(text, HEADINGS)).toMatchObject({ ok: true });
  });
});
