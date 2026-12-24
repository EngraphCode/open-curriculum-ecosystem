/** Proves that each entry of a list of parts is one change to one plan, and that nothing else in the plan moves. */

import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { expandParts } from './parts.js';

const PLAN = `---
title: A plan
themes:
  - one
  - two
unindented:
- only
criteria:
  - id: "#c1"
    proofs:
      - kind: test
        shows: It runs
      - kind: reading
flow: { a: 1, b: [x] }
nothing:
last: 2026-01-01T09:00:00Z # the end
---

Before any heading.

## Job

Write it.

\`\`\`text
## Not a heading
\`\`\`

<!--
## Nor this
-->

## Who gains

Everyone.
`;

const FILE = 'alpha/plan.md';
const base = {
  repositories: ['alpha'],
  plans: [
    { repository: 'alpha', path: 'plan.md', text: PLAN },
    { repository: 'alpha', path: 'bare.md', text: 'no front matter' },
  ],
};
const breaks = { 'a-rule': { severity: 'error', places: [FILE] } };

function expand(...entries: readonly object[]): ReturnType<typeof expandParts> {
  return expandParts({ path: 'parts/some.json', text: JSON.stringify(entries) }, base);
}

/** The plan after one change. */
function changed(part: string, change: unknown): string | undefined {
  const [first] = unwrapOrThrow(expand({ file: FILE, part, change, breaks }));
  return first?.plans[0]?.text;
}

function refusal(entry: object): string {
  const expanded = expand({ file: FILE, part: 'title', change: 'remove', breaks, ...entry });
  return expanded.ok ? 'accepted' : expanded.error.message;
}

describe('a part taken out', () => {
  it.each([
    ['a field', 'title', 'title: A plan\n', ''],
    ['a field with a list', 'themes', 'themes:\n  - one\n  - two\n', ''],
    ['the first of a list', 'themes.0', '  - one\n', ''],
    ['the last of a list', 'themes.1', '\n  - two', ''],
    ['the only one of a list', 'unindented.0', '\n- only', '\n []'],
    ['the first field of a part', 'criteria.0.proofs.0.kind', 'kind: test\n        ', ''],
    ['the last field of a part', 'criteria.0.proofs.0.shows', '\n        shows: It runs', ''],
    ['the only field of a part', 'criteria.0.proofs.1.kind', 'kind: reading', '{}'],
    ['a field in braces', 'flow.a', 'a: 1, ', ''],
    ['the last field in braces', 'flow.b', ', b: [x]', ''],
    ['a field with no value', 'nothing', 'nothing:\n', ''],
    ['a section', '## Who gains', '## Who gains\n\nEveryone.\n', ''],
  ])('leaves the rest as it was: %s', (_, part, was, is) => {
    expect(changed(part, 'remove')).toBe(PLAN.replace(was, is));
  });

  it('takes out a section up to the next heading, and not to one in a fence or a comment', () => {
    const [before = '', after = ''] = PLAN.split(/## Job[^]*(?=## Who gains)/u);

    expect(changed('## Job', 'remove')).toBe(`${before}${after}`);
  });
});

describe('a part set to a value', () => {
  it.each([
    ['a word', 'title', 'Another', 'title: A plan', 'title: "Another"'],
    ['a number', 'criteria.0.proofs.0.kind', 7, 'kind: test', 'kind: 7'],
    ['a list in the place of one text', 'title', ['a', 'b'], 'title: A plan', 'title: ["a","b"]'],
    ['a text in the place of a list', 'themes', 'x', '\n  - one\n  - two', '\n  "x"'],
    ['a value in the place of a flush list', 'unindented', [], '\n- only', '\n []'],
    ['a member of a list', 'themes.1', 'three', '- two', '- "three"'],
    ['a value where there was none', 'nothing', null, 'nothing:', 'nothing: null'],
    ['a value beside a comment', 'last', 'x', '2026-01-01T09:00:00Z', '"x"'],
    ['a new field', 'extra', 'x', 'title: A', '"extra": "x"\ntitle: A'],
    [
      'a new field of a part',
      'criteria.0.proofs.0.reader',
      'x',
      'kind: test',
      '"reader": "x"\n        kind: test',
    ],
    ['a new field in braces', 'flow.c', 2, 'a: 1', '"c": 2, a: 1'],
  ])('leaves the rest as it was: %s', (_, part, set, was, is) => {
    expect(changed(part, { set })).toBe(PLAN.replace(was, is));
  });
});

describe('a list of parts', () => {
  it('gives a case for each entry, with a name of its own and what it breaks', () => {
    const cases = unwrapOrThrow(
      expand(
        { file: FILE, part: 'title', change: 'remove', breaks },
        { file: FILE, part: 'title', change: { set: 7 }, breaks },
      ),
    );

    expect(cases.map(({ name }) => name)).toStrictEqual([
      'parts/some.json [0]: title of alpha/plan.md, taken out',
      'parts/some.json [1]: title of alpha/plan.md, set to 7',
    ]);
    expect(JSON.parse(cases[0]?.expectation ?? '')).toStrictEqual({ rows: [], breaks });
  });

  it.each([
    ['a file that is not in the base set', { file: 'alpha/gone.md' }, 'alpha/gone.md'],
    ['a field that is not there', { part: 'criteria.0.gone' }, 'criteria.0.gone'],
    ['a position that is not there', { part: 'themes.2' }, 'themes.2'],
    ['a new member of a list', { part: 'themes.2', change: { set: 'x' } }, 'themes.2'],
    ['a new field of what is not there', { part: 'gone.kind', change: { set: 'x' } }, 'gone.kind'],
    ['a field of a text', { part: 'title.kind', change: { set: 'x' } }, 'title.kind'],
    ['a heading that is not there', { part: '## Gone' }, '## Gone'],
    ['a heading in a fence', { part: '## Not a heading' }, '## Not a heading'],
    ['a value for a heading', { part: '## Job', change: { set: 'x' } }, '## Job'],
    ['a plan with no front matter', { file: 'alpha/bare.md' }, 'alpha/bare.md'],
    ['a change it does not know', { change: 'removed' }, 'change'],
    ['a change to no value', { change: {} }, 'change'],
    ['a word it does not know', { rows: [1] }, 'rows'],
    ['no rule', { breaks: {} }, 'breaks'],
  ])('is refused for %s, by name', (_, entry, named) => {
    expect(refusal(entry)).toMatch(/^parts\/some\.json/u);
    expect(refusal(entry)).toContain(named);
  });

  it('names every entry that is wrong', () => {
    const entry = { file: FILE, change: 'remove', breaks };
    const expanded = expand({ ...entry, part: 'one' }, { ...entry, part: 'two' });

    expect(expanded.ok ? 'accepted' : expanded.error.message).toMatch(
      /\[0\]: one .*\n.*\[1\]: two /u,
    );
  });

  it.each([
    ['no JSON', '[', 'JSON'],
    ['no entry', '[]', 'parts/some.json'],
    ['a key held twice', '[{ "part": "a", "part": "b" }]', '"part" twice'],
  ])('is refused when it holds %s', (_, text, said) => {
    const expanded = expandParts({ path: 'parts/some.json', text }, base);

    expect(expanded.ok ? 'accepted' : expanded.error.message).toContain(said);
  });
});
