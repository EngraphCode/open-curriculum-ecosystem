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
  /** Files that git knows and that are gone from the disk. */
  readonly gone?: readonly string[];
  /** Files that the disk does not give, now. */
  readonly shut?: readonly string[];
  /** Files that are links at the commit. */
  readonly linked?: readonly string[];
  /** More files of the ontology, and links in its folder. */
  readonly ontology?: Texts;
  readonly ontologyLinks?: readonly string[];
}

const listOf = (names: readonly string[]): string => names.map((name) => `${name}\0`).join('');

/** Run the command in a repository, over every Turtle file of its shelves. */
function run(
  {
    now,
    then = now,
    gone = [],
    shut = [],
    linked = [],
    ontology = ONTOLOGY,
    ontologyLinks = [],
  }: Repository,
  argv: readonly string[] = ['--ontology', '/rules', 'shelf/**/*.ttl'],
) {
  const changed = Object.keys(then).filter((name) => now[name] !== then[name]);
  const answers = new Map([
    ['rev-parse --show-toplevel', '/repo\n'],
    ['rev-parse --verify --end-of-options origin/main^{commit}', `${COMMIT}\n`],
    [
      'ls-files -z --cached --others --exclude-standard',
      listOf([...Object.keys(now), ...gone, ...shut]),
    ],
    [
      `ls-tree -r -z --full-tree ${COMMIT}`,
      listOf([
        ...Object.keys(then).map((name) => `100644 blob 0\t${name}`),
        ...linked.map((name) => `120000 blob 0\t${name}`),
      ]),
    ],
    [`diff --name-only --no-renames -z ${COMMIT}`, listOf(changed)],
    ...changed.map((name): [string, string] => [`show ${COMMIT}:${name}`, then[name] ?? '']),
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
      expect.stringContaining('At the commit'),
      'error: shelf/untitled.ttl: https://example.org/books-rules#has-title: https://example.org/books#untitled > title: A book has a title.',
      '2 files of today, 2 files at the commit aaaaaaaaa, 2 rules run: 3 errors, 0 warnings.',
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

it('names each file that the disk refuses, and each link, and checks the others', async () => {
  const now = { 'shelf/untitled.ttl': UNTITLED };
  const { output } = await run({ now, shut: ['shelf/shut.ttl'], linked: ['shelf/link.ttl'] });
  expect(output).toStrictEqual([
    expect.stringMatching(/^error: shelf\/shut\.ttl: .*it is shut\./u),
    expect.stringMatching(/^error: shelf\/link\.ttl: .*At the commit.*it is a link/u),
    expect.stringContaining('#has-title'),
    '2 files of today, 2 files at the commit aaaaaaaaa, 2 rules run: 3 errors, 0 warnings.',
  ]);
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
