import type { Quad } from '@oaknational/graph-core/term';
import { describe, expect, it } from 'vitest';

import { loadFrontMatter, type FrontMatterOptions, type PlanText } from './index.js';

const BASE = 'https://example.test/plans/';
const TERM = 'https://example.test/plans#';
const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';
const ONE = '11111111-1111-7111-8111-11111111111a';
const TWO = '22222222-2222-7222-8222-22222222222b';
const THREE = '33333333-3333-7333-8333-33333333333c';
const NOBODY = '99999999-9999-7999-8999-99999999999d';
const FIRST = 'aaaaaaaa-aaaa-7aaa-8aaa-aaaaaaaaaaaa';
const SECOND = 'bbbbbbbb-bbbb-7bbb-8bbb-bbbbbbbbbbbb';

const CONTEXT = {
  '@version': 1.1,
  id: '@id',
  type: '@type',
  Plan: `${TERM}Plan`,
  title: `${TERM}title`,
  serves: { '@id': `${TERM}serves`, '@type': '@id' },
  advances: { '@id': `${TERM}advances`, '@type': '@id' },
  state: { '@id': `${TERM}state`, '@type': '@vocab', '@context': { live: `${TERM}live` } },
  kind: { '@id': `${TERM}kind`, '@type': '@vocab', '@context': { 'new work': `${TERM}newWork` } },
  themes: {
    '@id': `${TERM}themes`,
    '@type': '@id',
    '@container': '@list',
    '@context': { '@base': 'https://example.test/themes/' },
  },
  stages: { '@id': `${TERM}stages`, '@type': '@id', '@container': '@list' },
  closed: { '@id': `${TERM}closed`, '@context': { as: `${TERM}closedAs` } },
  taken_by: { '@id': `${TERM}takenBy`, '@context': { role: `${TERM}role`, agent: `${TERM}agent` } },
  criteria: {
    '@id': `${TERM}criteria`,
    '@context': {
      text: `${TERM}text`,
      taken_by: `${TERM}takenByText`,
      proofs: { '@id': `${TERM}proofs`, '@context': { shows: `${TERM}shows` } },
    },
  },
  taken_at: { '@id': `${TERM}takenAt`, '@type': 'http://www.w3.org/2001/XMLSchema#dateTime' },
  taken_on: { '@id': `${TERM}takenOn`, '@type': 'http://www.w3.org/2001/XMLSchema#date' },
  page: '@nest',
  lines: `${TERM}lines`,
  characters: `${TERM}characters`,
  page_heading: `${TERM}pageHeading`,
  page_summary: `${TERM}summary`,
  front_matter_characters: `${TERM}frontMatterCharacters`,
  front_matter_comments: `${TERM}frontMatterComments`,
  ticked_boxes: `${TERM}tickedBoxes`,
  left_empty: `${TERM}leftEmpty`,
  id_before: `${TERM}idBefore`,
  read_from: `${TERM}readFrom`,
  file_path: `${TERM}filePath`,
  Job: `${TERM}job`,
  'Who gains': `${TERM}whoGains`,
};

const OPTIONS: FrontMatterOptions = {
  context: JSON.stringify({ '@context': CONTEXT }),
  base: BASE,
  headings: ['Job', 'Who gains'],
};

function file(path: string, ...fields: readonly string[]): PlanText {
  const text = ['---', ...fields, '---', '', '## Job', '', 'Build it.', ''].join('\n');
  return { repository: 'alpha', path, text };
}

const plan = (id: string, ...fields: readonly string[]): PlanText =>
  file(`${id.slice(0, 1)}.md`, `id: ${id}`, 'type: Plan', ...fields);

/** Each statement as its predicate's own name and its object's value, for one subject. */
function statementsOf(quads: readonly Quad[], subject: string): readonly string[] {
  return quads
    .filter((quad) => quad.subject.value === subject)
    .map((quad) => `${quad.predicate.value.replace(TERM, '')} ${quad.object.value}`);
}

/** The graph of files that are expected to have no fault. */
async function graphOf(...files: readonly PlanText[]): Promise<{
  readonly quads: readonly Quad[];
  readonly origins: ReadonlyMap<string, { readonly repository: string; readonly path: string }>;
}> {
  const result = await loadFrontMatter(files, OPTIONS);
  expect(result.ok ? [] : result.error).toStrictEqual([]);
  return result.ok ? result.value : { quads: [], origins: new Map() };
}

describe('loadFrontMatter, on files with no fault', () => {
  it('addresses a part by its own id, and reaches it from another file', async () => {
    const { quads } = await graphOf(
      plan(ONE, `criteria:\n  - id: ${FIRST}\n    text: First`),
      plan(TWO, `serves: ${ONE}`, `advances: [${FIRST}]`),
    );

    expect(statementsOf(quads, `${BASE}${FIRST}`)).toStrictEqual(['text First']);
    expect(statementsOf(quads, `${BASE}${ONE}`)).toContain(`criteria ${BASE}${FIRST}`);
    expect(statementsOf(quads, `${BASE}${TWO}`)).toEqual(
      expect.arrayContaining([`serves ${BASE}${ONE}`, `advances ${BASE}${FIRST}`]),
    );
  });

  it('gives the fields, the repository and the facts of the page', async () => {
    const { quads } = await graphOf(plan(ONE, 'title: The terms', 'kind: new work'));
    const statements = statementsOf(quads, `${BASE}${ONE}`);

    expect(statements).toEqual(
      expect.arrayContaining([
        `${RDF_TYPE} ${TERM}Plan`,
        'title The terms',
        `kind ${TERM}newWork`,
        'readFrom alpha',
        'filePath 1.md',
        'job Build it.',
        'lines 4',
        'characters 18',
      ]),
    );
  });

  it('gives the heading of a page that has one, and what stands under it', async () => {
    const opened = plan(ONE);
    const text = opened.text.replace('## Job', '# The terms\n\nWhat they are.\n\n## Job');
    const { quads } = await graphOf({ ...opened, text }, plan(TWO));

    expect(statementsOf(quads, `${BASE}${ONE}`)).toEqual(
      expect.arrayContaining(['pageHeading The terms', 'summary What they are.']),
    );
    expect(
      statementsOf(quads, `${BASE}${TWO}`).filter((line) => /^(?:page|summary)/u.test(line)),
    ).toStrictEqual(['summary ']);
  });

  it('says which file each part came from', async () => {
    const { origins } = await graphOf(
      plan(ONE, `criteria:\n  - id: ${FIRST}\n    text: One`),
      plan(TWO, `criteria:\n  - id: ${SECOND}\n    text: Two`),
    );

    expect(origins.get(`${BASE}${FIRST}`)).toStrictEqual({ repository: 'alpha', path: '1.md' });
    expect(origins.get(`${BASE}${SECOND}`)?.path).toBe('2.md');
  });

  it('tells the title of a record, and nothing of its other headings', async () => {
    const text = `---\nid: ${ONE}\ntype: Plan\n---\n\n# A choice\n\n## Context\n\nWhy.\n`;
    const { quads } = await graphOf({ repository: 'alpha', path: '1.md', text, isRecord: true });

    expect(statementsOf(quads, `${BASE}${ONE}`)).toStrictEqual([
      `${RDF_TYPE} ${TERM}Plan`,
      'filePath 1.md',
      'pageHeading A choice',
      'readFrom alpha',
    ]);
  });

  it('gives the id that the file had before, where the caller knows of one', async () => {
    const { quads } = await graphOf({ ...plan(ONE), idBefore: TWO });

    expect(statementsOf(quads, `${BASE}${ONE}`)).toContain(`idBefore ${TWO}`);
  });

  it.each([
    ['a word that is on no list and can be an address', 'state: foo', `state ${BASE}foo`],
    ['an address outside the plans', 'serves: pkg:npm/yaml', 'serves pkg:npm/yaml'],
    ['a percent sign that begins a code', 'serves: "a%20b"', `serves ${BASE}a%20b`],
    ['an address in another alphabet', 'serves: "種/σπόρος"', `serves ${BASE}種/σπόρος`],
    [
      'an address with every one of its parts',
      'serves: "https://me@example.test:8080/a/b;c=(1)?q=a/b&r=\\ue000#d?e"',
      'serves https://me@example.test:8080/a/b;c=(1)?q=a/b&r=\ue000#d?e',
    ],
    ['a day of a leap year', 'taken_on: 2028-02-29', 'takenOn 2028-02-29'],
    [
      'a time with a zone and a part of a second',
      'taken_at: 2001-02-03T04:05:06.5+01:00',
      /^takenAt 2001-02-03T04:05:06\.5\+01:00$/u,
    ],
    [
      'a time with nine digits after the point',
      'taken_at: 2001-02-03T04:05:06.123456789Z',
      'takenAt 2001-02-03T04:05:06.123456789Z',
    ],
    ['a list that the context keeps as a list, and that is empty', 'themes: []', /^themes .*nil$/u],
  ])('leaves %s to the rules', async (_name, field, statement) => {
    const { quads } = await graphOf(plan(ONE, field));

    expect(statementsOf(quads, `${BASE}${ONE}`)).toContainEqual(
      typeof statement === 'string' ? statement : expect.stringMatching(statement),
    );
  });

  it('takes a name by its nearest meaning, where one is a group and the other is not', async () => {
    const { quads } = await graphOf(
      plan(
        ONE,
        `taken_by:\n  id: ${SECOND}\n  role: Implementer`,
        `criteria:\n  - id: ${FIRST}\n    taken_by: Reviewer`,
      ),
    );

    expect(statementsOf(quads, `${BASE}${FIRST}`)).toStrictEqual(['takenByText Reviewer']);
  });

  it('gives an empty graph for no file', async () => {
    expect(await loadFrontMatter([], OPTIONS)).toStrictEqual({
      ok: true,
      value: { quads: [], origins: new Map(), pages: new Map(), typed: [], leftOut: [] },
    });
  });
});

describe('loadFrontMatter, on files with a fault', () => {
  it.each([
    ['an unknown key', 'foo: 1', 'unknown-key', 'foo'],
    ['an unknown key, nested', `criteria:\n  - id: ${FIRST}\n    foo: [1]`, 'unknown-key', 'foo'],
    ['a web address as a context', '"@context": https://example.test/c', 'unknown-key', '@context'],
    [
      'a web address as a context, nested',
      `criteria:\n  - id: ${FIRST}\n    "@context": https://example.test/c\n    text: One`,
      'unknown-key',
      '@context',
    ],
    ['a key that only the program adds', 'read_from: abc', 'program-key', 'read_from'],
    ['a heading typed as a field', 'Job: Build it', 'heading-as-field', 'Job'],
    ['a word with a space that is on no list', 'kind: old work', 'bad-value', 'kind'],
    [
      'a type in a part, which the program works out',
      `criteria:\n  - id: ${FIRST}\n    type: Plan`,
      'program-key',
      'type',
    ],
    ['an address with a character it cannot hold', 'serves: "http://x><b"', 'bad-value', 'serves'],
    ['a file name with a square bracket', 'serves: plan[1].md', 'bad-value', 'serves'],
    ['a percent sign that begins no code', 'state: 50%', 'bad-value', 'state'],
    ['an address with two hashes', 'serves: "a#b#c"', 'bad-value', 'serves'],
    ['an address with a port of letters', 'serves: "http://a:port/"', 'bad-value', 'serves'],
    ['a character for private use', String.raw`serves: "a\ue000b"`, 'bad-value', 'serves'],
    ['a tag character of plane 14', String.raw`serves: "a\U000E0067"`, 'bad-value', 'serves'],
    ['a code that is no character', String.raw`serves: "a\uFDD0"`, 'bad-value', 'serves'],
    ['a square bracket after a question mark', 'serves: "a?b[1]"', 'bad-value', 'serves'],
    ['such an address in a list', 'themes: [a, "b[1]"]', 'bad-value', 'themes'],
    ['the name of a nameless part', 'serves: _:b0', 'bad-value', 'serves'],
    ['a word that the processor drops', 'state: "@foo"', 'bad-value', 'state'],
    ['a day that no month has', 'taken_on: 2026-02-30', 'bad-value', 'taken_on'],
    ['a month that no year has', 'taken_at: 2026-13-01T10:00:00Z', 'bad-value', 'taken_at'],
    ['an hour that no day has', 'taken_at: 2001-02-03T25:00:00Z', 'bad-value', 'taken_at'],
    ['a text where a group belongs', 'taken_by: Implementer', 'bad-value', 'taken_by'],
    ['a number where a group belongs', 'closed: 5', 'bad-value', 'closed'],
    ['a boolean where a group belongs', 'closed: true', 'bad-value', 'closed'],
    [
      'a text in a list of groups',
      `criteria:\n  - id: ${FIRST}\n    text: One\n  - Two`,
      'bad-value',
      'criteria',
    ],
    ['such a text, nested', `criteria:\n  - id: ${FIRST}\n    proofs: seen`, 'bad-value', 'proofs'],
    ['an empty map', 'taken_by: {}', 'bad-front-matter', 'taken_by'],
    ['a value left empty', 'closed:', 'bad-value', 'closed'],
    ['an empty list that leaves no trace', 'closed: []', 'bad-value', 'closed'],
    ['such a list, nested', `criteria:\n  - id: ${FIRST}\n    proofs: []`, 'bad-value', 'proofs'],
    ['a link to no plan', `serves: ${NOBODY}`, 'links-nowhere', 'serves'],
    [
      'a link to no plan, in upper case',
      `serves: ${NOBODY.toUpperCase()}`,
      'links-nowhere',
      'serves',
    ],
    ['a link in a list of lists', `stages: [["${ONE}"], ["${NOBODY}"]]`, 'links-nowhere', 'stages'],
    ['a part with no id', 'criteria:\n  - text: One', 'bad-id', 'id'],
    ['a part whose id is a name', 'criteria:\n  - id: "#c1"', 'bad-id', 'id'],
    [
      'a part whose id is a random UUID',
      'criteria:\n  - id: 99999999-9999-4999-8999-99999999999d',
      'bad-id',
      'id',
    ],
    [
      'an id twice in one file',
      `criteria:\n  - id: ${FIRST}\n  - id: ${FIRST}`,
      'duplicate-id',
      FIRST,
    ],
  ])('refuses %s, naming the file and the key', async (_name, field, name, key) => {
    const result = await loadFrontMatter([plan(ONE, field)], OPTIONS);

    expect(result).toMatchObject({
      ok: false,
      error: [{ name, key, repository: 'alpha', path: '1.md' }],
    });
  });

  it('takes a link to nothing that was given where the field may lead outside, and in no other field', async () => {
    const options = { ...OPTIONS, mayLeadOutside: new Set(['advances']) };
    const read = (field: string): ReturnType<typeof loadFrontMatter> =>
      loadFrontMatter([plan(ONE, field)], options);

    expect((await read(`advances: ${NOBODY}`)).ok).toBe(true);
    expect(await read(`serves: ${NOBODY}`)).toMatchObject({
      ok: false,
      error: [{ name: 'links-nowhere', key: 'serves' }],
    });
  });

  it('looks up a link also while another file cannot be read, and takes each id in that one for given', async () => {
    const unreadable = { ...plan(TWO, 'state: live'), text: `id: ${TWO}\nparts: ${FIRST}\n` };
    const faultsOf = async (link: string): Promise<readonly string[]> => {
      const result = await loadFrontMatter([plan(ONE, `serves: ${link}`), unreadable], OPTIONS);
      return result.ok ? [] : result.error.map(({ name }) => name);
    };

    expect(await faultsOf(NOBODY)).toStrictEqual(['links-nowhere', 'no-front-matter']);
    expect(await faultsOf(TWO)).toStrictEqual(['no-front-matter']);
    expect(await faultsOf(FIRST)).toStrictEqual(['no-front-matter']);
  });

  it('takes a link for good that leads to an id of a file which is left out', async () => {
    const options = { ...OPTIONS, idsElsewhere: new Set([NOBODY]) };

    expect(await loadFrontMatter([plan(ONE, `serves: ${NOBODY}`)], options)).toMatchObject({
      ok: true,
    });
    expect(await loadFrontMatter([plan(ONE, `serves: ${TWO}`)], options)).toMatchObject({
      ok: false,
      error: [{ name: 'links-nowhere', key: 'serves' }],
    });
  });

  it('takes an empty list and says so where the field may be one, and in no other field', async () => {
    const options = { ...OPTIONS, mayBeEmpty: new Set(['advances']) };
    const read = (field: string): ReturnType<typeof loadFrontMatter> =>
      loadFrontMatter([plan(ONE, field)], options);
    const saidEmpty = async (field: string): Promise<readonly string[]> => {
      const result = await read(field);
      return result.ok
        ? result.value.quads
            .filter(({ predicate }) => predicate.value === `${TERM}leftEmpty`)
            .map(({ object }) => object.value)
        : ['refused'];
    };

    expect(await saidEmpty('advances: []')).toStrictEqual(['advances']);
    expect(await saidEmpty('state: live')).toStrictEqual([]);
    expect(await read('serves: []')).toMatchObject({
      ok: false,
      error: [{ name: 'bad-value', key: 'serves' }],
    });
  });

  it.each([
    ['a word that the processor drops', 'state: "@foo"', 'state "@foo" is on no list'],
    ['a day that no month has', 'taken_on: 2026-02-30', 'taken_on "2026-02-30" is not a real'],
    ['a time without a zone', 'taken_at: 2001-02-03T04:05:06', 'write the zone, such as Z'],
    [
      'a time with ten digits after the point',
      'taken_at: 2001-02-03T04:05:06.1234567890Z',
      'taken_at "2001-02-03T04:05:06.1234567890Z" has more than nine digits after the point',
    ],
    ['an empty list', 'closed: []', 'write at least one entry, or leave the field out where'],
    ['a day typed for a time', 'taken_at: 2001-02-03', '"2001-02-03" is not a real date and time'],
  ])('names the value, and says what is wrong with it, for %s', async (_name, field, said) => {
    const result = await loadFrontMatter([plan(ONE, field)], OPTIONS);

    expect(result.ok ? '' : result.error[0]?.message).toContain(said);
  });

  it('says which fields a group has, at the line of the text that stands for it', async () => {
    const lines = ['criteria:', `  - id: ${FIRST}`, '  - Two', 'taken_by: Implementer'];
    const result = await loadFrontMatter([plan(ONE, ...lines)], OPTIONS);

    expect(result.ok ? [] : result.error.map(({ message }) => message)).toStrictEqual([
      expect.stringMatching(
        /^Line 6: criteria holds fields .* such as text, taken_by and proofs.*"Two"/u,
      ),
      expect.stringMatching(/^Line 7: taken_by holds fields .* such as role and agent.*"Impl/u),
    ]);
  });

  it('gives the reason when a file fails as a whole, and what failed underneath', async () => {
    const context = { ...CONTEXT, label: '@index', note: '@index' };
    const options = { ...OPTIONS, context: JSON.stringify({ '@context': context }) };
    const result = await loadFrontMatter([plan(ONE, 'label: a', 'note: b')], options);
    const [fault] = result.ok ? [] : result.error;

    expect(fault).toMatchObject({ name: 'bad-value', path: '1.md' });
    expect(fault?.message).toContain('colliding keywords');
    expect(fault?.cause).toBeInstanceOf(Error);
  });

  it('keeps what failed underneath beside the fault of one field', async () => {
    const result = await loadFrontMatter([plan(ONE, 'foo: 1')], OPTIONS);

    expect(result.ok ? undefined : result.error[0]?.cause).toBeInstanceOf(Error);
  });

  it.each(['my repo', '', 'a:b', 'a#b'])(
    'names the repository "%s" once, and blames no file for it',
    async (repository) => {
      const files = [plan(ONE), plan(TWO), plan(THREE, 'foo: 1')];
      const named = files.map((planText) => ({ ...planText, repository }));
      const result = await loadFrontMatter(named, OPTIONS);

      const faults = result.ok ? [] : result.error;

      expect(faults).toMatchObject([{ name: 'bad-repository', repository }]);
      expect(faults[0]).not.toHaveProperty('path');
      expect(faults[0]?.message).toContain(`"${repository}"`);
    },
  );

  it('takes a repository named with its owner', async () => {
    const { quads } = await graphOf({ ...plan(ONE), repository: 'owner/.git-hub_1' });

    expect(statementsOf(quads, `${BASE}${ONE}`)).toContain('readFrom owner/.git-hub_1');
  });

  it('names each broken link of a list, with its own line', async () => {
    const broken = [SECOND, NOBODY];
    const lines = ['advances:', `  - ${broken[0]}`, `  - ${ONE}`, `  - ${broken[1]}`];
    const result = await loadFrontMatter([plan(ONE, ...lines)], OPTIONS);

    expect(result.ok ? [] : result.error.map(({ message }) => message)).toStrictEqual([
      expect.stringMatching(`^Line 5: advances "${broken[0]}" `),
      expect.stringMatching(`^Line 7: advances "${broken[1]}" `),
    ]);
  });

  it('names an unknown key once, at its own line, whatever it holds', async () => {
    const lines = ['foo:', `  - id: ${FIRST}`, '    title: One', `  - id: ${SECOND}`];
    const result = await loadFrontMatter([plan(ONE, ...lines)], OPTIONS);

    expect(result.ok ? [] : result.error.map(({ message }) => message)).toStrictEqual([
      expect.stringMatching(/^Line 4: foo /u),
    ]);
  });

  it.each([
    ['is missing', 'title: One'],
    ['climbs out of the base', 'id: ../x'],
    ['is a number', 'id: 12'],
    ['is in upper case', `id: ${ONE.toUpperCase()}`],
    ['is a random UUID', 'id: 99999999-9999-4999-8999-99999999999d'],
  ])('refuses a plan whose id %s', async (_name, field) => {
    expect(await loadFrontMatter([file('a.md', field)], OPTIONS)).toMatchObject({
      ok: false,
      error: [{ name: 'bad-id', key: 'id', path: 'a.md' }],
    });
  });

  it('names a file with no front matter, and one whose page has a fault', async () => {
    const files = [
      { repository: 'alpha', path: 'none.md', text: '## Job\n' },
      { repository: 'beta', path: 'page.md', text: `---\nid: ${ONE}\n---\n\n## Notes\n` },
    ];

    expect(await loadFrontMatter(files, OPTIONS)).toMatchObject({
      ok: false,
      error: [
        { name: 'no-front-matter', repository: 'alpha', path: 'none.md' },
        { name: 'unknown-heading', key: 'Notes', repository: 'beta', path: 'page.md' },
      ],
    });
  });

  it('gives each of two files with one id a fault, which names the other file', async () => {
    const files = [
      file('a.md', `id: ${ONE}`),
      { ...file('b.md', `id: ${ONE}`), repository: 'beta' },
    ];
    const result = await loadFrontMatter(files, OPTIONS);

    expect(result).toMatchObject({
      ok: false,
      error: [
        { name: 'duplicate-id', key: ONE, repository: 'alpha', path: 'a.md' },
        { name: 'duplicate-id', key: ONE, repository: 'beta', path: 'b.md' },
      ],
    });
    const [first, second] = result.ok ? [] : result.error.map(({ message }) => message);
    expect(first).toContain('beta/b.md');
    expect(second).toContain('alpha/a.md');
  });

  it('gives a copied plan one fault, whatever its parts, and one more for a part of a third plan', async () => {
    const parts = `criteria:\n  - id: ${TWO}\n  - id: ${THREE}`;
    const files = [
      file('a.md', `id: ${ONE}`, parts),
      file('b.md', `id: ${ONE}`, parts),
      file('c.md', `id: ${THREE}`),
    ];
    const result = await loadFrontMatter(files, OPTIONS);

    expect(result).toMatchObject({
      ok: false,
      error: [
        { path: 'a.md', message: `The id ${ONE} is taken by alpha/b.md as well.` },
        { path: 'a.md', message: `The id ${THREE} is taken by alpha/c.md as well.` },
        { path: 'b.md', message: `The id ${ONE} is taken by alpha/a.md as well.` },
        { path: 'b.md', message: `The id ${THREE} is taken by alpha/c.md as well.` },
        { path: 'c.md', message: `The id ${THREE} is taken by alpha/a.md and alpha/b.md as well.` },
      ],
    });
  });

  it.each(['Work Plan', '3'])('refuses the type %s of a file', async (type) => {
    const result = await loadFrontMatter([file('1.md', `id: ${ONE}`, `type: ${type}`)], OPTIONS);

    expect(result).toMatchObject({ ok: false, error: [{ name: 'bad-value', key: 'type' }] });
  });

  it('refuses an id that a plan and a part of another plan both have', async () => {
    const files = [plan(ONE), plan(TWO, `criteria:\n  - id: ${ONE}`)];

    expect(await loadFrontMatter(files, OPTIONS)).toMatchObject({
      ok: false,
      error: [
        { name: 'duplicate-id', key: ONE, path: '1.md' },
        { name: 'duplicate-id', key: ONE, path: '2.md' },
      ],
    });
  });

  it('gives the faults of every file, with each link to an id that stands in none of them', async () => {
    const files = [
      plan(ONE, 'foo: 1', 'closed: []'),
      file('b.md', 'id: nonsense'),
      plan(THREE, `serves: ${TWO}`),
    ];
    const result = await loadFrontMatter(files, OPTIONS);

    expect(result.ok ? [] : result.error.map((fault) => fault.name)).toStrictEqual([
      'unknown-key',
      'bad-value',
      'bad-id',
      'links-nowhere',
    ]);
  });
});

describe('loadFrontMatter, on a context that cannot be used', () => {
  it.each([
    ['is no JSON', '{'],
    ['holds no @context', '{}'],
    ['is a web address', '{ "@context": "https://example.test/c" }'],
    ['imports a web address', '{ "@context": { "@import": "https://example.test/c" } }'],
    ['lacks what the program adds', '{ "@context": { "id": "@id" } }'],
  ])('returns bad-context alone when it %s', async (_name, context) => {
    const files = [{ repository: 'alpha', path: 'none.md', text: '' }];

    const result = await loadFrontMatter(files, { ...OPTIONS, context });

    expect(result.ok ? [] : result.error.map(({ name }) => name)).toStrictEqual(['bad-context']);
  });

  it('returns bad-context alone when the base does not end in a slash', async () => {
    const options = { ...OPTIONS, base: 'https://example.test/plans' };
    const result = await loadFrontMatter([plan(ONE)], options);

    expect(result).toMatchObject({ ok: false, error: [{ name: 'bad-context' }] });
  });

  it('keeps what failed underneath a context that is no JSON', async () => {
    const result = await loadFrontMatter([], { ...OPTIONS, context: '{' });

    expect(result.ok ? undefined : result.error[0]?.cause).toBeInstanceOf(SyntaxError);
  });

  it('names a heading that the context does not know', async () => {
    const result = await loadFrontMatter([], { ...OPTIONS, headings: ['Job', 'Outcome'] });

    expect(result.ok ? '' : result.error[0]?.message).toContain('Outcome');
  });

  it('says which address it refused to fetch', async () => {
    const context = '{ "@context": { "@import": "https://example.test/c" } }';
    const result = await loadFrontMatter([], { ...OPTIONS, context });

    expect(result.ok ? '' : result.error[0]?.message).toContain(
      'Refused to load https://example.test/c',
    );
  });
});

const readFar = (...files: readonly PlanText[]): ReturnType<typeof loadFrontMatter> =>
  loadFrontMatter(files, { ...OPTIONS, asFarAsItGoes: true });

describe('loadFrontMatter, on files that are read as far as they go', () => {
  it('takes a link to no plan, since the files may link to others', async () => {
    expect(await readFar(plan(ONE, `serves: ${NOBODY}`))).toMatchObject({
      ok: true,
      value: { leftOut: [] },
    });
  });

  it.each<[string, readonly string[], string]>([
    ['a field that is not known', ['judged_by: someone'], 'judged_by'],
    ['a field that the program adds', ['file_path: abc'], 'file_path'],
    ['a heading as a field', ['Job: build'], 'Job'],
    ['a field with nothing in it', ['advances: []'], 'advances'],
    ['a word on no list', ['state: "on hold"'], 'state'],
    ['a value where fields belong', ['closed: done'], 'closed'],
    ['fields in brackets', ['closed: { as: done }'], 'closed'],
    ['a text cut short by a hash', ['serves: x #1 of them'], 'serves'],
    ['a part with no id', ['criteria:', '  - text: First'], 'id'],
    ['a part with a type of its own', ['criteria:', `  - id: ${FIRST}`, '    type: Plan'], 'type'],
  ])('leaves out %s, names it, and reads the rest', async (_, fields, key) => {
    const result = await readFar(plan(ONE, ...fields, 'title: The terms'));

    expect(result).toMatchObject({ ok: true, value: { leftOut: [{ key, path: '1.md' }] } });
    const said = result.ok ? statementsOf(result.value.quads, `${BASE}${ONE}`) : [];
    expect(said).toContain('title The terms');
    expect(said).toContain('job Build it.');
    expect(said.filter((line) => line.startsWith(`${key} `))).toStrictEqual([]);
  });

  it('keeps the parts beside one that is left out, and the fields beside one in a part', async () => {
    const criteria = ['criteria:', `  - id: ${FIRST}`, '    text: First', '    judged_by: someone'];
    const result = await readFar(plan(ONE, ...criteria, '  - text: Second'));
    const quads = result.ok ? result.value.quads : [];

    expect(statementsOf(quads, `${BASE}${ONE}`)).toContain(`criteria ${BASE}${FIRST}`);
    expect(statementsOf(quads, `${BASE}${FIRST}`)).toStrictEqual(['text First']);
    expect(quads.some(({ subject }) => subject.termType === 'BlankNode')).toBe(false);
  });

  it('leaves out a section that no plan has or that stands twice, and names each', async () => {
    const whole = plan(ONE);
    const text = `${whole.text}\n## Old\n\nGone.\n\n## Who gains\n\nA\n\n## Who gains\n\nB\n`;
    const result = await readFar({ ...whole, text });

    expect(result).toMatchObject({
      ok: true,
      value: { leftOut: [{ key: 'Old' }, { key: 'Who gains' }] },
    });
    const said = result.ok ? statementsOf(result.value.quads, `${BASE}${ONE}`) : [];
    expect(said).toContain('job Build it.');
    expect(said.filter((line) => line.startsWith('whoGains'))).toStrictEqual([]);
  });

  it('reads a page that Markdown shows and a plan may not have, and names what it is', async () => {
    const whole = plan(ONE);
    const result = await readFar({ ...whole, text: `${whole.text}\n<b>Now</b>\n` });

    expect(result).toMatchObject({ ok: true, value: { leftOut: [{ name: 'raw-html' }] } });
  });

  it.each<[string, string]>([
    ['no front matter', 'Only words.'],
    ['front matter that is not closed', `---\nid: ${ONE}\n`],
    ['YAML that cannot be read', `---\nid: ${ONE}\ntitle: [\n---\n`],
    ['a field that is typed twice', `---\nid: ${ONE}\ntitle: a\ntitle: b\n---\n`],
    ['no id', '---\ntype: Plan\n---\n'],
    ['the id of another', plan(TWO).text],
  ])('refuses a file with %s all the same', async (_, text) => {
    const result = await readFar(plan(TWO), { repository: 'alpha', path: 'bad.md', text });

    expect(result.ok ? [] : result.error.map(({ name }) => name)).not.toStrictEqual([]);
  });
});
