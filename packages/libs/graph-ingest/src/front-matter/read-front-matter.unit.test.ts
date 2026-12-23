import { describe, expect, it } from 'vitest';

import { readFrontMatter } from './read-front-matter.js';

const HEADINGS = ['Job', 'Who gains'];

/** A file that holds the given lines of front matter, and a page. */
function planText(...lines: readonly string[]): string {
  return ['---', ...lines, '---', '', '## Job', '', 'Text.', ''].join('\n');
}

describe('readFrontMatter', () => {
  it('gives the fields with their lines, and the facts of the page after them', () => {
    const result = readFrontMatter(planText('title: One', 'proofs: [{ kind: test }]'), HEADINGS);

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
                    fields: [{ key: 'kind', line: 3, value: { kind: 'scalar', value: 'test' } }],
                  },
                ],
              },
            },
          ],
        },
        page: { lines: 4, sections: [{ heading: 'Job', empty: false }] },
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
    ['an alias', planText('title: &one One', 'other: *one')],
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

  it('names the line of broken YAML and does not quote it', () => {
    const text = planText('title: One', 'secret: a: b');
    const printed = JSON.stringify(readFrontMatter(text, HEADINGS));

    expect(printed).toContain('Line 3');
    expect(printed).not.toContain('secret');
  });

  it.each([
    ['at the top', planText('title: One', 'title: Two'), 'title'],
    ['nested', planText('agreed: { at: a, at: b }'), 'at'],
  ])('names a key typed twice %s', (_name, text, key) => {
    expect(readFrontMatter(text, HEADINGS)).toMatchObject({
      ok: false,
      error: [{ name: 'bad-front-matter', key }],
    });
  });

  it.each(['page', 'lines', 'characters', 'held_in', 'empty', 'digest'])(
    'refuses %s, which only the program adds, at any depth',
    (key) => {
      const fault = { ok: false, error: [{ name: 'program-key', key }] };

      expect(readFrontMatter(planText(`${key}: 1`), HEADINGS)).toMatchObject(fault);
      expect(readFrontMatter(planText(`criteria: [{ ${key}: 1 }]`), HEADINGS)).toMatchObject(fault);
    },
  );

  it('refuses a heading of the page typed as a field, at any depth', () => {
    const fault = { ok: false, error: [{ name: 'heading-as-field', key: 'Who gains' }] };

    expect(readFrontMatter(planText('Who gains: All'), HEADINGS)).toMatchObject(fault);
    expect(readFrontMatter(planText('criteria: [{ Who gains: All }]'), HEADINGS)).toMatchObject(
      fault,
    );
  });

  it.each(['ex:foo', '@context', '@reverse', '__proto__'])(
    'refuses the key %s, which the JSON-LD processor would let through, at any depth',
    (key) => {
      const fault = { ok: false, error: [{ name: 'unknown-key', key }] };

      expect(readFrontMatter(planText(`"${key}": { a: b }`), HEADINGS)).toMatchObject(fault);
      expect(readFrontMatter(planText(`criteria: [{ "${key}": 1 }]`), HEADINGS)).toMatchObject(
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
    ['left empty in a nested field', 'criteria: [{ text: }]', 'text'],
    ['that loses its zeros as a number', 'agent: 007', 'agent'],
    ['that is too large a number', 'agent: 57e10234', 'agent'],
    ['that loses its last digits as a number', 'agent: 12345678901234567890', 'agent'],
    ['that is no text, number or boolean', 'agent: !!binary aGk=', 'agent'],
  ])('refuses a value %s', (_name, line, key) => {
    expect(readFrontMatter(planText(line), HEADINGS)).toMatchObject({
      ok: false,
      error: [{ name: 'bad-value', key }],
    });
  });

  it('gives every fault of the keys and the values at once', () => {
    const text = planText('page: 1', 'Job: Build', 'closed:');

    expect(readFrontMatter(text, HEADINGS)).toMatchObject({
      ok: false,
      error: [{ name: 'program-key' }, { name: 'heading-as-field' }, { name: 'bad-value' }],
    });
  });
});
