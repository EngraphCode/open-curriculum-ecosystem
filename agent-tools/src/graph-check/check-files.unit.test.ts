/**
 * Proves, with a made-up ontology about the books of a lending library, that files are checked by the rules of
 * an ontology alone, and that nothing that goes wrong in one file or one rule hides another.
 */

import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { checkFiles } from './check-files.js';
import { OWN, OWN_RULES, type CheckInput, type TextFile } from './types.js';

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

const GOOD = turtle('shelf/good.ttl', 'b:emma a b:Book ; b:title "Emma" .');
const NO_TITLE = turtle('shelf/no-title.ttl', 'b:untitled a b:Book .');

/** Check some files by the terms, the shapes and some more files of the ontology. */
async function findingsOf(
  files: readonly TextFile[],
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

describe('what cannot be read or run', () => {
  const broken: TextFile = { path: 'shelf/broken.ttl', text: 'b:emma b:title' };

  it('is an error for a file, and hides no other', async () => {
    const found = await findingsOf([broken, NO_TITLE]);
    expect(found).toMatchObject([
      { rule: OWN_RULES.fileNotRead, severity: 'error', files: ['shelf/broken.ttl'] },
      noTitle,
    ]);
  });

  it('is not taken for something that was there before and is gone', async () => {
    const lost = rule(
      'lost',
      'GRAPH b:asItWas { ?subject a b:Book } FILTER NOT EXISTS { ?subject a b:Book }',
    );
    const before = [turtle(broken.path, 'b:emma a b:Book .')];
    expect(await findingsOf([broken], [lost], { before })).toMatchObject([
      { rule: OWN_RULES.fileNotRead },
    ]);
  });

  it('is a warning for a file as it was before, which nobody can mend there', async () => {
    expect(await findingsOf([GOOD], [], { before: [broken] })).toMatchObject([
      { rule: OWN_RULES.fileNotRead, severity: 'warning' },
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
