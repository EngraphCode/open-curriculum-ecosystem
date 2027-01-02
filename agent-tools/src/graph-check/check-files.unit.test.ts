/**
 * Proves, with a made-up ontology about the books of a lending library, that files are checked by the rules of
 * an ontology alone, and that nothing that goes wrong in one file or one rule hides another.
 */

import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { checkFiles } from './check-files.js';
import { OWN, OWN_RULES, type CheckInput, type OlderVersion, type TextFile } from './types.js';

const BOOKS = 'https://example.org/books#';
const RULES = 'https://example.org/books-rules#';

const PREFIXES = `@prefix b: <${BOOKS}> .
@prefix rule: <${RULES}> .
@prefix own: <${OWN}> .
@prefix owl: <http://www.w3.org/2002/07/owl#> .
@prefix sd: <http://www.w3.org/ns/sparql-service-description#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
`;
const ASKS = PREFIXES.replaceAll(/@prefix (.*) \.\n/gu, 'PREFIX $1\n');

const turtle = (path: string, text: string): TextFile => ({ path, text: PREFIXES + text });

/** A rule that finds the subjects of a pattern. */
const rule = (name: string, pattern: string, says = 'wrong', folder = 'rules'): TextFile => ({
  path: `queries/${folder}/${name}.rq`,
  text: `${ASKS}SELECT DISTINCT ?subject ?severity ?message WHERE { ${pattern} BIND(sh:Violation AS ?severity) BIND("${says}" AS ?message) }`,
});

const TERMS = turtle(
  'books.ttl',
  `b:Book a owl:Class . b:partOf a owl:ObjectProperty . b:inSeries a owl:ObjectProperty .
   b:asItWas a sd:Graph .`,
);
const SHAPES = turtle(
  'shapes/book.ttl',
  `rule:book a sh:NodeShape ; sh:targetClass b:Book ; sh:property rule:has-title .
   rule:has-title a sh:PropertyShape ; sh:path b:title ; sh:minCount 1 ; sh:message "A book has a title." .`,
);
const SERIES: TextFile = {
  path: 'queries/relations/in-series.rq',
  text: `${ASKS}CONSTRUCT { ?book b:inSeries ?series } WHERE { ?book b:partOf ?part . ?part b:partOf ?series }`,
};

const LOST = rule(
  'lost',
  'GRAPH b:asItWas { ?subject a b:Book } FILTER NOT EXISTS { ?subject a b:Book }',
);

const GOOD = turtle('shelf/good.ttl', 'b:emma a b:Book ; b:title "Emma" .');
const NO_TITLE = turtle('shelf/no-title.ttl', 'b:untitled a b:Book .');
const AS_TERM = turtle('shelf/as-term.ttl', 'b:emma b:says <<( b:one b:partOf b:series )>> .');

/** Check some files by the terms, the shapes and some more files of the ontology. */
async function findingsOf(
  files: CheckInput['files'],
  rules: readonly TextFile[] = [],
  more: Partial<CheckInput> = {},
) {
  const checked = await checkFiles({
    ontology: [TERMS, SHAPES, ...rules],
    files,
    before: [],
    now: '2027-01-02T10:00:00Z',
    ...more,
  });
  return unwrapOrThrow(checked).findings;
}

/** A version of a file, at a commit whose id is one letter again and again. */
const at = (letter: string, file: CheckInput['before'][number]): OlderVersion => ({
  commit: letter.repeat(40),
  file,
});

/** Any message that holds a text. */
const saying = (text: string): unknown => expect.stringContaining(text);

const noTitle = {
  rule: `${RULES}has-title`,
  severity: 'error',
  subject: `${BOOKS}untitled`,
  files: ['shelf/no-title.ttl'],
  message: 'A book has a title.',
  property: `${BOOKS}title`,
};

it('finds nothing in files that break no rule', async () => {
  expect(await findingsOf([GOOD])).toStrictEqual([]);
});

it('names the rule, the subject, its file, the property and the message of what a shape finds', async () => {
  expect(await findingsOf([GOOD, NO_TITLE])).toStrictEqual([noTitle]);
});

it('calls a rule that is a query by the name of its file, in the namespace of the shapes', async () => {
  const lent = turtle('shelf/lent.ttl', 'b:emma b:lentTo b:nobody .');
  const found = await findingsOf([GOOD, lent], [rule('lent-out', '?subject b:lentTo ?who .')]);
  expect(found).toStrictEqual([
    {
      rule: `${RULES}lent-out`,
      severity: 'error',
      subject: `${BOOKS}emma`,
      files: ['shelf/good.ttl', 'shelf/lent.ttl'],
      message: 'wrong',
    },
  ]);
});

it('takes a warning for a warning', async () => {
  const text = rule('old', '?subject b:old true .').text.replace('sh:Violation', 'sh:Warning');
  const found = await findingsOf(
    [turtle('a.ttl', 'b:emma b:old true .')],
    [{ path: 'queries/rules/old.rq', text }],
  );
  expect(found).toMatchObject([{ rule: `${RULES}old`, severity: 'warning' }]);
});

it('tells a thing with no address by what leads to it', async () => {
  const file = turtle('a.ttl', 'b:emma b:hasLoan [ b:hasFine [ b:unpaid true ] ] .');
  const found = await findingsOf([file], [rule('unpaid', '?subject b:unpaid true .')]);
  expect(found).toMatchObject([{ subject: `${BOOKS}emma > hasLoan > hasFine`, files: ['a.ttl'] }]);
});

it('places a finding where something is said of its subject, and not where that is only named', async () => {
  const found = await findingsOf([GOOD], [rule('class', '?subject a owl:Class .')]);
  expect(found).toMatchObject([{ subject: `${BOOKS}Book`, files: ['books.ttl'] }]);
});

it('names the file of a finding that is about a file', async () => {
  const empty: TextFile = { path: 'shelf/empty.ttl', text: '' };
  const asks = rule(
    'empty',
    '?subject own:path ?path . FILTER NOT EXISTS { ?subject own:holds ?x }',
  );
  expect(await findingsOf([empty, GOOD], [asks])).toMatchObject([
    { rule: `${RULES}empty`, files: ['shelf/empty.ttl'] },
  ]);
});

it.each([
  ['a shape and a query', [LOST], 2],
  ['no rule that cannot be run', [LOST, { path: 'queries/rules/no-query.rq', text: 'SELECT' }], 2],
  ['no shape where one is at fault', [LOST, turtle('shapes/x.ttl', 'rule:x sh:misspelt 1 .')], 1],
])('counts the rules that ran: %s', async (_, rules, rulesRun) => {
  const checked = await checkFiles({
    ontology: [TERMS, SHAPES, ...rules],
    files: [GOOD],
    before: [],
    now: '2027-01-02T10:00:00Z',
  });
  expect(unwrapOrThrow(checked)).toMatchObject({ rulesRun, compares: true });
});

it('runs no answer and no case of the ontology', async () => {
  const answer = rule('all', '?subject a b:Book .', 'wrong', 'answers');
  const oddCase: TextFile = { path: 'cases/broken.ttl', text: 'this is no Turtle' };
  expect(await findingsOf([GOOD], [answer, oddCase])).toStrictEqual([]);
});

describe('what a rule can ask for', () => {
  it('is the path of each file, and what each file holds', async () => {
    const asks = rule(
      'one-file-each',
      '?one own:path ?first ; own:holds ?subject . ?two own:path ?second ; own:holds ?subject . FILTER(STR(?first) < STR(?second))',
    );
    const again = turtle('shelf/again.ttl', 'b:emma b:title "Emma" .');
    expect(await findingsOf([GOOD, again], [asks])).toMatchObject([
      { rule: `${RULES}one-file-each`, subject: `${BOOKS}emma` },
    ]);
  });

  it('is a file by itself, in a graph that has its name', async () => {
    const asks = rule(
      'in-one',
      'GRAPH <https://example.org/oce/graph-check/file/shelf/no-title.ttl> { ?subject a b:Book }',
    );
    const found = await findingsOf([GOOD, NO_TITLE], [asks]);
    expect(found).toMatchObject([noTitle, { rule: `${RULES}in-one`, subject: `${BOOKS}untitled` }]);
  });

  it('is the time', async () => {
    const asks = rule('late', '?subject b:due ?due . FILTER(?due < <urn:value:now>)');
    const files = [
      turtle('a.ttl', 'b:emma b:due "2027-01-01T00:00:00Z"^^xsd:dateTime .'),
      turtle('b.ttl', 'b:persuasion b:due "2027-01-03T00:00:00Z"^^xsd:dateTime .'),
    ];
    expect(await findingsOf(files, [asks])).toMatchObject([{ subject: `${BOOKS}emma` }]);
  });

  it('is what the files held before, in the graph that the ontology declares, and where it stood', async () => {
    const asks = rule(
      'lost',
      'GRAPH b:asItWas { ?subject a b:Book . ?file own:holds ?subject } FILTER NOT EXISTS { ?subject a b:Book }',
    );
    expect(await findingsOf([GOOD], [asks], { before: [GOOD, NO_TITLE] })).toMatchObject([
      { rule: `${RULES}lost`, subject: `${BOOKS}untitled`, files: ['shelf/no-title.ttl'] },
    ]);
  });

  it('is what a relation makes, of today and of before, each by itself', async () => {
    const [whole, half] = [
      turtle('a.ttl', 'b:one b:partOf b:part . b:part b:partOf b:series .'),
      turtle('a.ttl', 'b:one b:partOf b:part .'),
    ];
    const rules = [
      SERIES,
      rule('in-series-now', '?subject b:inSeries ?series .'),
      rule('in-series-then', 'GRAPH b:asItWas { ?subject b:inSeries ?series }'),
    ];
    expect(await findingsOf([whole], rules, { before: [half] })).toMatchObject([
      { rule: `${RULES}in-series-now` },
    ]);
    expect(await findingsOf([half], rules, { before: [whole] })).toMatchObject([
      { rule: `${RULES}in-series-then` },
    ]);
  });
});

describe('which files and folders are there', () => {
  const ASKED = turtle(
    'there.ttl',
    'own:fileThere a owl:DatatypeProperty . own:folderThere a owl:DatatypeProperty .',
  );
  const noFile = rule(
    'no-file',
    '?subject b:printedIn ?path . FILTER NOT EXISTS { ?any own:fileThere ?path }',
  );
  const noFolder = rule(
    'no-folder',
    '?subject b:printedIn ?path . FILTER NOT EXISTS { ?any own:folderThere ?path }',
  );
  const printed = (path: string) => turtle('a.ttl', `b:emma b:printedIn "${path}" .`);

  it.each([
    ['a file', 'hall/press/one.txt', ['no-folder']],
    ['a file at the root', 'two words.txt', ['no-folder']],
    ['the folder of a file', 'hall/press', ['no-file']],
    ['a folder above it', 'hall', ['no-file']],
    ['a folder that stands where a file was', 'attic', ['no-file']],
    ['nothing', 'hall/press/two.txt', ['no-file', 'no-folder']],
    ['a folder with a slash at its end', 'hall/', ['no-file', 'no-folder']],
  ])('tells a rule of %s', async (_, path, broken) => {
    const there = ['hall/press/one.txt', 'two words.txt', 'attic', 'attic/box.txt'];
    const found = await findingsOf([printed(path)], [ASKED, noFile, noFolder], { there });
    expect(found.map((finding) => finding.rule)).toStrictEqual(broken.map((name) => RULES + name));
  });

  it('says it of the address that the path has, as a file that is checked has it', async () => {
    const asks = rule('checked', '?subject own:path ?path ; own:fileThere ?path .');
    const found = await findingsOf([GOOD], [ASKED, asks], { there: [GOOD.path, 'hall/x.txt'] });
    expect(found).toMatchObject([{ rule: `${RULES}checked`, files: [GOOD.path] }]);
  });

  it('tells what was there before in the graph of before alone', async () => {
    const asks = rule(
      'thrown-out',
      `?subject b:printedIn ?path . GRAPH b:asItWas { ?file own:fileThere ?path . ?folder own:folderThere "hall" }
       FILTER NOT EXISTS { ?file own:fileThere ?path }`,
    );
    const files = [printed('hall/one.txt')];
    const [one, other] = [['hall/one.txt'], ['attic/box.txt']];
    expect(
      await findingsOf(files, [ASKED, asks], { there: other, thereBefore: one }),
    ).toMatchObject([{ rule: `${RULES}thrown-out` }]);
    expect(
      await findingsOf(files, [ASKED, asks], { there: one, thereBefore: other }),
    ).toStrictEqual([]);
  });

  it.each([
    ['neither', [], []],
    ['files alone', ['own:fileThere'], ['file']],
    ['folders alone', ['own:folderThere'], ['folder']],
  ])('tells only what the ontology declares: %s', async (_, declared, told) => {
    const rules = [
      turtle('there.ttl', declared.map((term) => `${term} a owl:DatatypeProperty .`).join(' ')),
      rule('file', '?subject own:fileThere ?path .'),
      rule('folder', '?subject own:folderThere ?path .'),
    ];
    const there = ['hall/one.txt'];
    const found = await findingsOf([GOOD], rules, { there, thereBefore: there });
    expect(found.map((finding) => finding.rule)).toStrictEqual(told.map((name) => RULES + name));
  });
});

describe('what cannot be read or run', () => {
  const broken: TextFile = { path: 'shelf/broken.ttl', text: 'b:emma b:title' };

  it('is an error for a file, and hides no other', async () => {
    const found = await findingsOf([broken, NO_TITLE]);
    expect(found).toMatchObject([
      { rule: OWN_RULES.fileNotRead, severity: 'error', files: ['shelf/broken.ttl'] },
      noTitle,
    ]);
  });

  it('is an error for a file with what the engines of the rules refuse, and the others are checked', async () => {
    const found = await findingsOf([AS_TERM, NO_TITLE]);
    expect(found).toMatchObject([
      { rule: OWN_RULES.fileNotRead, severity: 'error', files: ['shelf/as-term.ttl'] },
      noTitle,
    ]);
  });

  it('is an error for a file that the disk refuses, with the reason', async () => {
    const found = await findingsOf([{ path: 'shelf/shut.ttl', refused: 'it is shut.' }, NO_TITLE]);
    expect(found).toMatchObject([
      {
        rule: OWN_RULES.fileNotRead,
        files: ['shelf/shut.ttl'],
        message: saying('it is shut.'),
      },
      noTitle,
    ]);
  });

  it.each([
    ['is no Turtle', broken],
    ['holds what the engines refuse', AS_TERM],
    ['git does not give', { path: 'shelf/shut.ttl', refused: 'it is shut.' }],
  ])(
    'is an error for a file at the commit that %s, and the others are compared',
    async (_, file) => {
      const found = await findingsOf([GOOD], [LOST], { before: [file, NO_TITLE] });
      expect(found).toMatchObject([
        {
          rule: OWN_RULES.fileNotRead,
          severity: 'error',
          files: [file.path],
          message: saying('At the commit'),
        },
        { rule: `${RULES}lost`, subject: `${BOOKS}untitled` },
      ]);
    },
  );

  it('leaves to the ontology what a file that cannot be read today means for what was there before', async () => {
    const before = [turtle(broken.path, 'b:emma a b:Book .')];
    const lenient = rule(
      'lost-for-sure',
      `GRAPH b:asItWas { ?subject a b:Book . ?file own:holds ?subject } FILTER NOT EXISTS { ?subject a b:Book }
       FILTER NOT EXISTS { ?file own:notRead true }`,
    );
    expect(await findingsOf([broken], [LOST, lenient], { before })).toMatchObject([
      { rule: OWN_RULES.fileNotRead },
      { rule: `${RULES}lost`, files: [broken.path] },
    ]);
  });

  it('is told to the rules on the side where it could not be read, with its path', async () => {
    const rules = [
      rule('unread-now', '?subject own:notRead true ; own:path ?path .'),
      rule('unread-then', 'GRAPH b:asItWas { ?subject own:notRead true ; own:path ?path }'),
    ];
    const unread = { rule: OWN_RULES.fileNotRead };
    expect(await findingsOf([broken], rules)).toMatchObject([
      unread,
      { rule: `${RULES}unread-now`, files: [broken.path] },
    ]);
    expect(await findingsOf([GOOD], rules, { before: [broken] })).toMatchObject([
      unread,
      { rule: `${RULES}unread-then`, files: [broken.path] },
    ]);
  });

  it('is an error for a relation that fails over some files, and says over which', async () => {
    const odd = turtle('a.ttl', 'b:one b:partOf b:part . b:part b:partOf "a text" .');
    const failed = (side: string) => ({
      rule: OWN_RULES.ruleNotRun,
      files: [SERIES.path],
      message: saying(side),
    });
    expect(await findingsOf([odd], [SERIES], { before: [GOOD] })).toMatchObject([
      failed('over the files of today'),
    ]);
    expect(await findingsOf([GOOD], [SERIES], { before: [odd] })).toMatchObject([
      failed('over the files at the commit'),
    ]);
  });

  it('is an error for each rule that cannot be run, by its name, and the others are run', async () => {
    const found = await findingsOf(
      [NO_TITLE],
      [
        rule('asks-too-much', '?subject b:id <urn:value:unheardOf> .'),
        { path: 'queries/rules/no-query.rq', text: 'SELECT nothing' },
        rule('is-book', '?subject a b:Book .'),
      ],
    );
    expect(found).toMatchObject([
      { rule: OWN_RULES.ruleNotRun, subject: `${RULES}asks-too-much` },
      { rule: OWN_RULES.ruleNotRun, subject: `${RULES}no-query` },
      noTitle,
      { rule: `${RULES}is-book` },
    ]);
  });

  it('is an error for a relation that names what is not declared', async () => {
    const wrong = { ...SERIES, text: SERIES.text.replace('b:partOf ?part', 'b:misspelt ?part') };
    expect(await findingsOf([NO_TITLE], [wrong])).toMatchObject([
      { rule: OWN_RULES.ruleNotRun, subject: 'queries/relations/in-series.rq' },
      noTitle,
    ]);
  });

  it('is an error for the shapes together, and the queries are run', async () => {
    const wrong = turtle('shapes/wrong.ttl', 'rule:wrong a sh:NodeShape ; sh:misspelt 1 .');
    const found = await findingsOf([NO_TITLE], [wrong, rule('is-book', '?subject a b:Book .')]);
    expect(found).toMatchObject([
      { rule: OWN_RULES.ruleNotRun, subject: 'shapes' },
      { rule: `${RULES}is-book` },
    ]);
  });
});

describe('a file that cannot be read at the commit to compare with', () => {
  const path = 'shelf/broken.ttl';
  const broken: TextFile = { path, text: 'b:emma b:title' };
  const unreadable = [
    at('a', broken),
    at('b', { path, refused: 'it is a link.' }),
    at('c', { ...AS_TERM, path }),
  ];
  const older = at('d', turtle(path, 'b:persuasion a b:Book .'));
  const oldest = at('e', turtle(path, 'b:sanditon a b:Book .'));
  const UNREAD_THEN = rule('unread-then', 'GRAPH b:asItWas { ?subject own:notRead true }');
  const ASKS_WHERE = rule(
    'lost',
    'GRAPH b:asItWas { ?subject a b:Book . ?file own:holds ?subject ; own:path ?path } FILTER NOT EXISTS { ?subject a b:Book }',
  );

  /** What is found where the branch has mended the file, and its versions before are these. */
  const mended = (versions: Iterable<OlderVersion>, files: CheckInput['files'] = [GOOD]) =>
    findingsOf(files, [ASKS_WHERE, UNREAD_THEN], { before: [broken], olderOf: () => versions });

  it('is compared by its newest version that can be read, and a warning says which', async () => {
    expect(await mended([...unreadable, older, oldest])).toMatchObject([
      {
        rule: OWN_RULES.fileNotRead,
        severity: 'warning',
        subject: path,
        files: [path],
        message: saying('ddddddddd'),
      },
      { rule: `${RULES}lost`, subject: `${BOOKS}persuasion`, files: [path] },
    ]);
  });

  it('is an error that says why, where a newer version could not be had, and the rules get the older one', async () => {
    const found = await mended([{ unknown: 'git is shut.' }, older]);
    expect(found).toMatchObject([
      {
        rule: OWN_RULES.fileNotRead,
        severity: 'error',
        files: [path],
        message: saying(
          'ddddddddd. A newer one could not be had, and what that one held could be lost unseen: git is shut.',
        ),
      },
      { rule: `${RULES}lost`, subject: `${BOOKS}persuasion` },
    ]);
  });

  it('is not compared, where no version at its path can be read, which a warning says and a rule can ask', async () => {
    expect(await mended(unreadable)).toMatchObject([
      {
        rule: OWN_RULES.fileNotRead,
        severity: 'warning',
        message: saying('No version at this path can be read, so nothing was compared for it.'),
      },
      { rule: `${RULES}unread-then`, files: [path] },
    ]);
  });

  it('is an error that says why, where it is not known whether an older version could be read', async () => {
    expect(await mended([...unreadable, { unknown: 'git is shut.' }])).toMatchObject([
      { rule: OWN_RULES.fileNotRead, severity: 'error', message: saying('git is shut.') },
      { rule: `${RULES}unread-then`, files: [path] },
    ]);
  });

  it('is an error today all the same, where it cannot be read today either', async () => {
    expect(await mended([...unreadable, older], [broken])).toMatchObject([
      { rule: OWN_RULES.fileNotRead, severity: 'error', files: [path] },
      { rule: OWN_RULES.fileNotRead, severity: 'warning', files: [path] },
      { rule: `${RULES}lost` },
    ]);
  });

  it('is looked for in its own versions alone, and no further back than the first that can be read', async () => {
    const asked: string[] = [];
    function* versions(of: string): Generator<OlderVersion> {
      for (const version of [...unreadable, older, oldest]) {
        asked.push(`${of} ${'commit' in version ? version.commit.slice(0, 1) : '?'}`);
        yield version;
      }
    }
    await findingsOf([GOOD], [], { before: [GOOD, broken], olderOf: versions });
    expect(asked).toStrictEqual(['a', 'b', 'c', 'd'].map((commit) => `${path} ${commit}`));
  });

  it('is the only kind whose versions are asked for', async () => {
    const asked: string[] = [];
    const olderOf = (of: string): readonly OlderVersion[] => {
      asked.push(of);
      return [older];
    };
    await findingsOf([broken], [LOST], { before: [GOOD, NO_TITLE], olderOf });
    expect(asked).toStrictEqual([]);
  });
});

it.each([
  ['a file that is no Turtle', { path: 'more.ttl', text: 'b:emma b:title' }],
  ['two graphs for what was before', turtle('more.ttl', 'b:another a sd:Graph .')],
  ['shapes in two namespaces', turtle('shapes/more.ttl', 'b:shape a sh:NodeShape .')],
])('cannot use an ontology with %s', async (_, file) => {
  const checked = await checkFiles({
    ontology: [TERMS, SHAPES, file],
    files: [GOOD],
    before: [],
    now: '2027-01-02T10:00:00Z',
  });
  expect(checked).toMatchObject({ ok: false, error: { name: 'bad-ontology' } });
});
