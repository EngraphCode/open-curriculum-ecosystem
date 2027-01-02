/**
 * Proves what the `graph-check` command finds in a repository, what it prints and how it ends, with a made-up
 * ontology about the books of a lending library and a git and a disk that are held in memory.
 */

import path from 'node:path';

import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { GitRunner } from '../coordination/git.js';
import { runGraphCheck } from './command.js';

const COMMIT = 'a'.repeat(40);
const PREFIXES = `@prefix b: <https://example.org/books#> .
@prefix rule: <https://example.org/books-rules#> .
@prefix sd: <http://www.w3.org/ns/sparql-service-description#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
`;

/** The folder `/rules`, as the computer that this runs on names it. */
const RULES = path.resolve('/rules');
const inRules = (name: string): string => path.posix.join(RULES, name);

/** The files of the ontology, each by its path from that folder. */
const ONTOLOGY = {
  'books.ttl': `${PREFIXES}b:asItWas a sd:Graph .`,
  'cases/broken.ttl': 'this is no Turtle',
  'shapes/book.ttl': `${PREFIXES}rule:book a sh:NodeShape ; sh:targetClass b:Book ; sh:property rule:has-title .
rule:has-title a sh:PropertyShape ; sh:path b:title ; sh:minCount 1 ; sh:message "A book\\nhas a title." .`,
  'queries/rules/lost.rq': `PREFIX b: <https://example.org/books#>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject ?severity ?message WHERE {
  GRAPH b:asItWas { ?subject a b:Book } FILTER NOT EXISTS { ?subject a b:Book }
  BIND(sh:Violation AS ?severity) BIND("It is lost." AS ?message)
}`,
};

const EMMA = `${PREFIXES}b:emma a b:Book ; b:title "Emma" .`;
const UNTITLED = `${PREFIXES}b:untitled a b:Book .`;

type Texts = Readonly<Record<string, string>>;

/** A repository at `/repo`, by what its files hold now and what they held at the commit. */
interface Repository {
  readonly now: Texts;
  readonly then?: Texts;
  /** Files that git knows and that are gone from the disk, whether or not a folder has taken their place. */
  readonly gone?: readonly string[];
  /** Those of them whose place a folder has taken, all of whose files git ignores. */
  readonly giveWay?: readonly string[];
  /** Files that the disk does not give, now. */
  readonly shut?: readonly string[];
  /** Files that are links at the commit. */
  readonly linked?: readonly string[];
  /** What a file held at older commits than the one to compare with, newest first. `undefined`: it was not there. */
  readonly older?: Readonly<Record<string, readonly (string | undefined)[]>>;
  /** Whether the clone lacks a part of the history. */
  readonly isShallow?: boolean;
  /** What git is asked about the history and gives no answer to. */
  readonly unanswered?: readonly string[];
  /** More files of the ontology, and links in its folder. */
  readonly ontology?: Texts;
  readonly ontologyLinks?: readonly string[];
}

/** What git says of a path at a commit where a file stands, or a link. */
const standsAt = (commit: string, name: string, mode = '100644'): [string, string] => [
  `ls-tree -z --full-tree ${commit} -- ${name}`,
  `${mode} blob 0\t${name}\0`,
];

/** What git says of the older versions of a file, each of a commit that is named by a digit. */
function historyOf(name: string, older: readonly (string | undefined)[]): [string, string][] {
  const versions = older.map((text, index) => ({ text, commit: String(index + 1).repeat(40) }));
  return [
    [
      `log --first-parent --format=%H ${COMMIT} -- ${name}`,
      [COMMIT, ...versions.map(({ commit }) => commit), ''].join('\n'),
    ],
    ...versions.flatMap(({ text, commit }): [string, string][] =>
      text === undefined
        ? [[`ls-tree -z --full-tree ${commit} -- ${name}`, '']]
        : [standsAt(commit, name), [`show ${commit}:${name}`, text]],
    ),
  ];
}

const listOf = (names: readonly string[]): string => names.map((name) => `${name}\0`).join('');

/** What git says of the history of every file of the commit. */
function historiesOf({
  now,
  then = now,
  linked = [],
  older = {},
  isShallow = false,
  unanswered = [],
}: Repository): readonly [string, string][] {
  const answers: [string, string][] = [
    ...Object.entries(then).flatMap(([name, text]): [string, string][] => [
      standsAt(COMMIT, name),
      [`show ${COMMIT}:${name}`, text],
    ]),
    ...linked.map((name) => standsAt(COMMIT, name, '120000')),
    ...[...Object.keys(then), ...linked].flatMap((name) => historyOf(name, older[name] ?? [])),
    ['rev-parse --is-shallow-repository', `${String(isShallow)}\n`],
  ];
  return answers.filter(([asked]) => !unanswered.includes(asked));
}

/** Run the command in a repository, over every Turtle file of its shelves. */
function run(repository: Repository, argv = ['--ontology', '/rules', 'shelf/**/*.ttl']) {
  const {
    now,
    then = now,
    gone = [],
    giveWay,
    shut = [],
    linked = [],
    ontology = ONTOLOGY,
    ontologyLinks = [],
  } = repository;
  const changed = Object.keys(then).filter((name) => now[name] !== then[name]);
  const answers = new Map([
    ['rev-parse --show-toplevel', '/repo\n'],
    ['rev-parse --verify --end-of-options origin/main^{commit}', `${COMMIT}\n`],
    [
      'ls-files -z --cached --others --exclude-standard',
      listOf([...Object.keys(now), ...gone, ...shut]),
    ],
    ['ls-files -z --deleted', listOf(gone.filter((name) => !giveWay?.includes(name)))],
    ['diff-files --name-only --diff-filter=D -z', listOf(gone)],
    [
      `ls-tree -r -z --full-tree ${COMMIT}`,
      listOf([
        ...Object.keys(then).map((name) => `100644 blob 0\t${name}`),
        ...linked.map((name) => `120000 blob 0\t${name}`),
      ]),
    ],
    [`diff --name-only --no-renames -z ${COMMIT}`, listOf(changed)],
    ...historiesOf(repository),
  ]);
  const runGit: GitRunner = (args) => {
    const answer = answers.get(args.join(' '));
    return answer === undefined ? err(new Error(`git has no ${args.join(' ')}`)) : ok(answer);
  };
  const links = ontologyLinks.map(inRules);
  const disk = new Map([
    ...Object.entries(ontology).map(([name, text]): [string, string] => [inRules(name), text]),
    ...Object.entries(now).map(([name, text]): [string, string] => [`/repo/${name}`, text]),
  ]);
  return runGraphCheck({
    argv,
    cwd: '/repo',
    now: '2027-01-02T10:00:00Z',
    runGit,
    disk: {
      list: (folder) =>
        Promise.resolve(
          ok(
            [...disk.keys(), ...links]
              .filter((name) => name.startsWith(`${folder}/`))
              .map((name) => ({
                path: name.slice(folder.length + 1),
                isLink: links.includes(name),
              })),
          ),
        ),
      read: (path) => {
        if (shut.some((name) => path === `/repo/${name}`)) {
          return Promise.resolve(err(new Error('it is shut.')));
        }
        const text = disk.get(path);
        return Promise.resolve(text === undefined ? err('missing' as const) : ok(text));
      },
    },
  });
}

it('ends with 0 where nothing is wrong', async () => {
  expect(await run({ now: { 'shelf/a/emma.ttl': EMMA } })).toStrictEqual({
    exitCode: 0,
    output: ['1 file of today, 1 file at the commit aaaaaaaaa, 2 rules run: 0 errors, 0 warnings.'],
    errors: [],
  });
});

it('prints each error of each file, on a line of its own, and ends with 1', async () => {
  const now = {
    'shelf/broken.ttl': 'no Turtle',
    'shelf/untitled.ttl': UNTITLED,
    'hall/x.ttl': 'no',
  };
  expect(await run({ now })).toMatchObject({
    exitCode: 1,
    output: [
      expect.stringContaining('error: shelf/broken.ttl: '),
      expect.stringMatching(/^warning: shelf\/broken\.ttl: .*At the commit/u),
      'error: shelf/untitled.ttl: https://example.org/books-rules#has-title: https://example.org/books#untitled > title: A book has a title.',
      '2 files of today, 2 files at the commit aaaaaaaaa, 2 rules run: 2 errors, 1 warning.',
    ],
  });
});

it('compares with what the same globs find at the commit, gone and changed files among them', async () => {
  const now = { 'shelf/one.ttl': EMMA };
  const then = { 'shelf/one.ttl': UNTITLED, 'shelf/two.ttl': `${PREFIXES}b:persuasion a b:Book .` };
  const { exitCode, output } = await run({ now, then, gone: ['shelf/two.ttl'] });
  const printed = output.join('\n');
  expect(exitCode).toBe(1);
  expect(printed).toContain('shelf/one.ttl: https://example.org/books-rules#lost: ');
  expect(printed).toContain('shelf/two.ttl: https://example.org/books-rules#lost: ');
  expect(output.at(-1)).toBe(
    '1 file of today, 2 files at the commit aaaaaaaaa, 2 rules run: 2 errors, 0 warnings.',
  );
});

/** A rule that says which of the paths that a book names are not in a pattern. */
const pathsNotIn = (
  pattern: string,
  says: string,
): string => `PREFIX b: <https://example.org/books#>
PREFIX own: <https://example.org/oce/graph-check#>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject ?severity ?message WHERE {
  ?subject b:printedIn ?path . FILTER NOT EXISTS { ${pattern} }
  BIND(sh:Violation AS ?severity) BIND(CONCAT("${says} ", ?path) AS ?message)
}`;

it('tells the rules which files of the whole checkout are there, now and at the commit', async () => {
  const names =
    '"tracked", "untracked", "gone", "gave-way", "ignored", "nested", "nested/", "link"';
  const book = { 'shelf/emma.ttl': `${PREFIXES}b:emma b:printedIn ${names} .` };
  const { output } = await run({
    now: { ...book, tracked: '', untracked: '', 'nested/': '' },
    then: { ...book, tracked: '', gone: '', 'gave-way': '' },
    gone: ['gone', 'gave-way'],
    giveWay: ['gave-way'],
    linked: ['link'],
    ontology: {
      ...ONTOLOGY,
      'there.ttl': `${PREFIXES}<https://example.org/oce/graph-check#fileThere> a b:Term .`,
      'queries/rules/now.rq': pathsNotIn('?any own:fileThere ?path', 'not now'),
      'queries/rules/then.rq': pathsNotIn(
        'GRAPH b:asItWas { ?any own:fileThere ?path }',
        'not then',
      ),
    },
  });
  const said = output.flatMap((line) => /not (?:now|then) .*$/u.exec(line) ?? []);
  expect(new Set(said)).toStrictEqual(
    new Set([
      'not now gone',
      'not now gave-way',
      'not now ignored',
      'not now nested',
      'not now nested/',
      'not now link',
      'not then untracked',
      'not then ignored',
      'not then nested',
      'not then nested/',
    ]),
  );
});

it('names each file that the disk refuses, and each link, and checks the others', async () => {
  const now = { 'shelf/untitled.ttl': UNTITLED };
  const { output } = await run({ now, shut: ['shelf/shut.ttl'], linked: ['shelf/link.ttl'] });
  expect(output).toStrictEqual([
    expect.stringMatching(/^error: shelf\/shut\.ttl: .*it is shut\./u),
    expect.stringMatching(/^warning: shelf\/link\.ttl: .*At the commit.*it is a link/u),
    expect.stringContaining('#has-title'),
    '2 files of today, 2 files at the commit aaaaaaaaa, 2 rules run: 2 errors, 1 warning.',
  ]);
});

describe('where a file cannot be read at the commit', () => {
  const name = 'shelf/emma.ttl';
  const then = { [name]: 'no Turtle' };
  const PERSUASION = `${PREFIXES}b:persuasion a b:Book ; b:title "Persuasion" .`;

  it('lets a branch mend it, with one warning that names the older commit', async () => {
    const older = { [name]: ['no Turtle either', undefined, EMMA, UNTITLED] };
    expect(await run({ now: { [name]: EMMA }, then, older })).toStrictEqual({
      exitCode: 0,
      output: [
        expect.stringMatching(/^warning: shelf\/emma\.ttl: .*#file-not-read: .*333333333\b/u),
        '1 file of today, 1 file at the commit aaaaaaaaa, 2 rules run: 0 errors, 1 warning.',
      ],
      errors: [],
    });
  });

  it('refuses a branch that loses what its last good version held', async () => {
    const older = { [name]: [PERSUASION] };
    expect(await run({ now: { [name]: EMMA }, then, older })).toMatchObject({
      exitCode: 1,
      output: [
        expect.stringMatching(/^warning: .*111111111\b/u),
        expect.stringMatching(/^error: shelf\/emma\.ttl: .*#lost: .*persuasion: It is lost\./u),
        '1 file of today, 1 file at the commit aaaaaaaaa, 2 rules run: 1 error, 1 warning.',
      ],
    });
  });

  it('compares a link by the file that stood there before it', async () => {
    const { output } = await run({
      now: { [name]: EMMA },
      then: {},
      linked: [name],
      older: { [name]: [PERSUASION] },
    });
    expect(output).toMatchObject([
      expect.stringMatching(/^warning: .*111111111\b.*it is a link/u),
      expect.stringContaining('persuasion: It is lost.'),
      expect.anything(),
    ]);
  });

  it('asks for the whole history, where the clone does not have it and no version there can be read', async () => {
    const now = { [name]: EMMA };
    expect(await run({ now, then, isShallow: true })).toMatchObject({
      exitCode: 1,
      output: [expect.stringMatching(/^error: .*git fetch --unshallow/u), expect.anything()],
    });
    expect(await run({ now, then, isShallow: true, older: { [name]: [EMMA] } })).toMatchObject({
      exitCode: 0,
    });
  });

  it.each([
    ['its history', `log --first-parent --format=%H ${COMMIT} -- ${name}`],
    ['a newer version than one that can be read', `show ${'1'.repeat(40)}:${name}`],
  ])('ends with 1 and the words of git, where git does not give %s', async (_, asked) => {
    const older = { [name]: [EMMA, EMMA] };
    const now = { [name]: EMMA };
    expect(await run({ now, then, older, unanswered: [asked] })).toMatchObject({
      exitCode: 1,
      output: [
        expect.stringContaining(`git has no ${asked}`),
        expect.stringContaining('1 error, 0 warnings.'),
      ],
    });
  });
});

it('says that nothing was compared, where the ontology declares no graph for it', async () => {
  const { 'shapes/book.ttl': shapes } = ONTOLOGY;
  const { output } = await run({
    now: { 'shelf/emma.ttl': EMMA },
    ontology: { 'shapes/book.ttl': shapes },
  });
  expect(output).toStrictEqual([
    '1 file of today, none at the commit aaaaaaaaa, since the ontology declares no graph for it, 1 rule run: 0 errors, 0 warnings.',
  ]);
});

it.each(['**/*.ttl', 'shelf/**', '{.shelf,attic}/.*.ttl'])(
  'finds a file and a folder whose name begins with a dot, by %s',
  async (glob) => {
    const now = { '.shelf/.untitled.ttl': UNTITLED, 'shelf/.a/untitled.ttl': UNTITLED };
    const { output } = await run({ now }, ['--ontology', '/rules', glob]);
    expect(output).toContainEqual(
      expect.stringContaining('.ttl: https://example.org/books-rules#'),
    );
  },
);

it('says which glob finds no file', async () => {
  const found = await run({ now: { 'shelf/emma.ttl': EMMA } }, [
    '--ontology',
    '/rules',
    'shelf/*.ttl',
    'attic/*.ttl',
  ]);
  expect(found).toMatchObject({
    exitCode: 1,
    output: [expect.stringContaining('glob-finds-nothing: attic/*.ttl: '), expect.anything()],
  });
});

describe('ends with 2, and says why, where nothing can be checked', () => {
  it.each(['shapes/more.ttl', 'queries/more'])(
    'when %s of the ontology is a link',
    async (link) => {
      const now = { 'shelf/emma.ttl': EMMA };
      const { exitCode, errors } = await run({ now, ontologyLinks: [link] });
      expect(exitCode).toBe(2);
      expect(errors.join('\n')).toContain(`${link} is a link`);
    },
  );

  it.each([
    ['it is given no ontology', ['shelf/*.ttl'], 'graph-check --ontology'],
    ['it is given no glob', ['--ontology', '/rules'], 'graph-check --ontology'],
    ['it does not know an option', ['--unheard-of'], 'graph-check --ontology'],
    ['there is no ontology in the folder', ['--ontology', '/attic', 'shelf/*.ttl'], 'namespace'],
    [
      'git does not know the commit',
      ['--ontology', '/rules', '--against', 'nowhere', 'shelf/*.ttl'],
      'nowhere',
    ],
  ])('when %s', async (_, argv, said) => {
    const { exitCode, errors } = await run({ now: { 'shelf/emma.ttl': EMMA } }, argv);
    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toContain(said);
  });
});
