/** Proves which parts of a rule are named, over an invented ontology in memory. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from '../command-result.js';
import { CASES, caseFiles, ONTOLOGY, ontologyTree } from '../test-helpers/ontology-tree.js';
import { shapesFile } from '../test-helpers/samples.js';
import { treeOf } from '../test-helpers/tree.js';
import { PLAN } from '../vocabulary.js';
import { printRun, runPartsCommand } from './parts-command.js';

type Files = Readonly<Record<string, string>>;

const WORK = 'alpha/work-plan.md';
const FOLDER = `/repo/${ONTOLOGY}`;

const change = (from: string, to: string) => ({ in: WORK, from, to });
const refusedAfter = (from: string, to: string) => ({ at: [WORK], changes: [change(from, to)] });

const TWIN = [change('The terms load', 'They load')];
const NO_TITLE = refusedAfter('title: Write the terms\n', '');
const OTHER_TITLE = refusedAfter('title: Write the terms', 'title: Read the terms');
const TWO_TITLES = refusedAfter('title: Write the terms', 'title: [Write the terms, Write it]');
const THREE_TITLES = refusedAfter('title: Write the terms', 'title: [Write it, Write that, Go]');
const SHORT_TITLE = [change('title: Write the terms', 'title: Write it')];
const ONE_MORE_SECTION = refusedAfter('They are written down.', 'Down.\n\n## Intent\n\nThey are.');

const shape = (says: string): Files => ({
  [`${FOLDER}/shapes/tried.ttl`]: shapesFile(
    'tried.ttl',
    `rule:tried sh:targetClass plan:WorkPlan ; ${says} ; sh:message "no" .`,
  ).text,
});

const query = (where: string): Files => ({
  [`${FOLDER}/queries/rules/tried.rq`]: `PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ("no" AS ?message)
WHERE { ${where} }`,
});

interface RunWith {
  readonly argv?: readonly string[];
  /** Twins beside the one that every run has. */
  readonly twins?: readonly unknown[];
}

/** Try the parts of the one rule in these files, with these cases. */
const run = async (
  files: Files,
  refused: readonly unknown[],
  { argv = ['--rule', 'tried'], twins = [] }: RunWith = {},
): Promise<CommandResult> =>
  runPartsCommand({
    argv,
    cwd: '/repo',
    fileSystem: treeOf({
      ...ontologyTree,
      ...caseFiles,
      ...files,
      [`/repo/${CASES}/rules/proofs.json`]: JSON.stringify({
        cases: [{ rule: 'tried', refused, twins: [TWIN, ...twins] }],
      }),
    }),
  });

/** The last line of every run that could be made. */
const NOT_TAKEN: unknown = expect.stringMatching(/^Not taken out, so read these yourself: /u);

/** The kind and the text of each part that has no case. */
const withNoCase = ({ errors }: CommandResult): readonly string[] =>
  errors
    .filter((line) => line.startsWith('NO CASE | tried | '))
    .map((line) => line.split(' | ').slice(3).join(': '));

describe('the parts of a shape', () => {
  const titled = shape('sh:path plan:title ; sh:minCount 1 ; sh:pattern "^Write"');

  it('ends with 0 where a case misses each of them', async () => {
    expect(await run(titled, [NO_TITLE, OTHER_TITLE])).toStrictEqual({
      exitCode: 0,
      output: [expect.stringMatching(/^parts: OK /u), NOT_TAKEN],
      errors: [],
    });
  });

  it('names the one that no case misses, with its rule and its file', async () => {
    const { exitCode, errors } = await run(titled, [NO_TITLE]);

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual([
      'NO CASE | tried | shapes/tried.ttl | pattern | sh:pattern "^Write" on title',
      expect.stringContaining('With no case: 1 (1 pattern). Not tried: 0.'),
      NOT_TAKEN,
    ]);
  });

  it.each<[string, string, readonly unknown[], readonly string[]]>([
    [
      'inside the shapes that a shape joins',
      `sh:or ( [ sh:path plan:title ; sh:minCount 1 ; sh:maxCount 1 ]
               [ sh:path plan:nothing ; sh:minCount 1 ] )`,
      [NO_TITLE],
      [
        'member of or: path nothing minCount "1" in sh:or',
        'maxCount: sh:maxCount "1" on title',
        'limit: sh:maxCount 1 read as 2 on title',
        'limit: sh:minCount 1 read as 2 on nothing',
      ],
    ],
    [
      'inside the shapes that a shape joins, where each has a case',
      `sh:or ( [ sh:path plan:title ; sh:minCount 1 ; sh:maxCount 1 ]
               [ sh:path plan:nothing ; sh:minCount 1 ] )`,
      [NO_TITLE, TWO_TITLES],
      [
        'member of or: path nothing minCount "1" in sh:or',
        'limit: sh:minCount 1 read as 2 on nothing',
      ],
    ],
    [
      'that a shape joins with sh:and',
      `sh:and ( [ sh:path plan:title ; sh:minCount 1 ]
                [ sh:path plan:title ; sh:pattern "^Write" ] )`,
      [NO_TITLE],
      [
        'member of and: path title pattern "^Write" in sh:and',
        'pattern: sh:pattern "^Write" on title',
      ],
    ],
    [
      'that a shape joins with sh:xone, where each has a case',
      `sh:xone ( [ sh:path plan:title ; sh:minCount 1 ]
                 [ sh:path plan:title ; sh:pattern "^Read" ; sh:minCount 1 ] )`,
      [OTHER_TITLE, NO_TITLE],
      [],
    ],
    [
      'that a shape rules out',
      `sh:not [ sh:path plan:title ; sh:pattern "^Read" ] ,
              [ sh:path plan:title ; sh:pattern "^Never" ]`,
      [OTHER_TITLE],
      ['not: sh:not path title pattern "^Never"'],
    ],
    [
      'that are one value of a list',
      'sh:path plan:title ; sh:in ( "Write the terms" "Write it" )',
      [OTHER_TITLE],
      ['member of in: "Write it" in sh:in on title'],
    ],
    [
      'that are the only value of a list, where a twin has it',
      'sh:path plan:title ; sh:in ( "Write the terms" )',
      [OTHER_TITLE],
      [],
    ],
    [
      'that are a limit which no case stands just under',
      'sh:path plan:title ; sh:maxCount 2',
      [THREE_TITLES],
      ['limit: sh:maxCount 2 read as 1 on title'],
    ],
    [
      'that count what has a shape',
      `sh:path plan:title ; sh:qualifiedMinCount 1 ;
       sh:qualifiedValueShape [ sh:pattern "^Write" ]`,
      [OTHER_TITLE],
      [],
    ],
    [
      'that close a shape',
      `sh:closed true ; sh:ignoredProperties (
         rdf:type plan:title plan:hasVersion plan:serves plan:hasCriterion plan:agreedAt plan:lineCount
         plan:characterCount plan:pageHeading plan:summary
         plan:frontMatterCount plan:frontMatterCommentCount plan:tickedBoxCount plan:readFrom plan:filePath )`,
      [ONE_MORE_SECTION],
      [],
    ],
  ])('finds those %s', async (_, says, refused, parts) => {
    const found = await run(shape(says), refused);

    expect(withNoCase(found)).toStrictEqual(parts);
    expect(found.exitCode).toBe(parts.length === 0 ? 0 : 1);
  });
});

describe('the parts of a shape that a twin alone can miss', () => {
  it('finds a case for a value of a list where a twin has the value', async () => {
    const listed = shape('sh:path plan:title ; sh:in ( "Write the terms" "Write it" )');

    expect(await run(listed, [OTHER_TITLE], { twins: [SHORT_TITLE] })).toMatchObject({
      exitCode: 0,
    });
  });

  it('names a limit that is no whole number as not tried, and ends with 1', async () => {
    const { exitCode, errors } = await run(
      shape(`sh:node [ sh:property [ sh:path plan:title ; sh:minCount 1 ] ,
                                    [ sh:path plan:lineCount ; sh:minInclusive 1.5 ] ]`),
      [NO_TITLE],
    );

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual([
      expect.stringMatching(/^NO CASE .*sh:minInclusive "1.5" on lineCount/u),
      expect.stringMatching(/^NOT TRIED .* limit .*sh:minInclusive 1.5 .*no whole number/u),
      expect.stringContaining('Not tried: 1 (1 limit).'),
      NOT_TAKEN,
    ]);
  });

  it('names the only shape of a list as not tried, since no list may be empty', async () => {
    const { exitCode, errors } = await run(
      shape('sh:or ( [ sh:path plan:title ; sh:minCount 1 ] )'),
      [NO_TITLE],
    );

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual([
      expect.stringMatching(/^NOT TRIED .* member of or /u),
      expect.stringContaining('With no case: 0. Not tried: 1 (1 member of or).'),
      NOT_TAKEN,
    ]);
  });
});

describe('the parts of a query', () => {
  const TITLE = '?subject a plan:WorkPlan ; plan:title ?title .';
  const READ = 'STRSTARTS(?title, "Read")';

  it.each<[string, string, readonly string[]]>([
    ['nothing where a twin needs the filter', `FILTER(${READ})`, []],
    [
      'a filter that changes nothing',
      `FILTER(${READ}) FILTER isLiteral(?title)`,
      ['filter: FILTER isLiteral(?title)'],
    ],
    [
      'a NOT EXISTS that changes nothing, and the filter in it, past a bracket in quotes',
      `FILTER(${READ}) FILTER NOT EXISTS { ?subject plan:nothing ?x . FILTER(?x = "}") }`,
      [
        'filter not exists: FILTER NOT EXISTS { ?subject plan:nothing ?x . FILTER(?x = "}") }',
        'filter: FILTER(?x = "}")',
        'sign: = read as != in (?x = "}")',
      ],
    ],
    [
      'an OPTIONAL that changes nothing, and a full stop after it',
      `OPTIONAL { ?subject plan:nothing ?x } . FILTER(${READ})`,
      ['optional: OPTIONAL { ?subject plan:nothing ?x }'],
    ],
    [
      'the sides of a condition that no case needs, and not the one that a twin needs',
      `FILTER(${READ} || (?title = "a" && ?title != "b"))`,
      [
        'side of a condition: (?title = "a" && ?title != "b")',
        'side of a condition: ?title != "b"',
        'sign: != read as = in (?title = "a" && ?title != "b")',
      ],
    ],
    [
      'a side of what a BIND works out',
      `BIND(${READ} || ?title = "a" AS ?bad) FILTER(?bad)`,
      ['side of a condition: ?title = "a"'],
    ],
    ['nothing where the cases stand on both sides of a number', 'FILTER(STRLEN(?title) < 15)', []],
    [
      'a number that no case comes near',
      `FILTER(${READ} && STRLEN(?title) > 3)`,
      [
        'side of a condition: STRLEN(?title) > 3',
        `sign: > read as >= in (${READ} && STRLEN(?title) > 3)`,
        `number: 3 read as 4 in (${READ} && STRLEN(?title) > 3)`,
        `number: 3 read as 2 in (${READ} && STRLEN(?title) > 3)`,
      ],
    ],
    [
      'the sign that no case stands on, where it is written with two marks',
      `FILTER(${READ} && STRLEN(?title) <= 20)`,
      [
        'side of a condition: STRLEN(?title) <= 20',
        `sign: <= read as < in (${READ} && STRLEN(?title) <= 20)`,
        `number: 20 read as 21 in (${READ} && STRLEN(?title) <= 20)`,
        `number: 20 read as 19 in (${READ} && STRLEN(?title) <= 20)`,
      ],
    ],
    [
      'a branch of a UNION, first, between or last',
      `{ ?subject plan:title "a" } UNION { ?subject plan:title "Read the terms" }
       UNION { ?subject plan:title "b" }`,
      [
        'branch of a union: { ?subject plan:title "a" }',
        'branch of a union: { ?subject plan:title "b" }',
      ],
    ],
    [
      'a member of an IN',
      'FILTER(?title IN ("a", "Read the terms", CONCAT("b", "c")))',
      ['member of IN: "a"', 'member of IN: CONCAT("b", "c")'],
    ],
    [
      'nothing where the only member of an IN has a case',
      'FILTER(?title IN ("Read the terms"))',
      [],
    ],
    [
      'a row of VALUES, whatever the form of its term',
      `VALUES ?bad { "Read the terms" "a"@en "9"^^<http://www.w3.org/2001/XMLSchema#integer>
         plan:x <urn:x:y> } FILTER(?title = ?bad)`,
      [
        'row of VALUES: "a"@en',
        'row of VALUES: "9"^^<http://www.w3.org/2001/XMLSchema#integer>',
        'row of VALUES: plan:x',
        'row of VALUES: <urn:x:y>',
      ],
    ],
    [
      'a row of VALUES for more than one variable',
      'VALUES (?bad ?why) { ("Read the terms" 1) ("a" UNDEF) } FILTER(?title = ?bad)',
      ['row of VALUES: ("a" UNDEF)'],
    ],
  ])('names %s', async (_, where, parts) => {
    const found = await run(query(`${TITLE} ${where}`), [OTHER_TITLE]);

    expect(withNoCase(found)).toStrictEqual(parts);
    expect(found.exitCode).toBe(parts.length === 0 ? 0 : 1);
  });

  it('names what the engine refuses as not tried, ends with 1, and still tries the rest', async () => {
    const { exitCode, errors } = await run(
      query(`${TITLE} FILTER(STRLEN(?title) -1 < 14) FILTER(isLiteral(?title))`),
      [OTHER_TITLE],
    );

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual([
      expect.stringMatching(/^NO CASE .*FILTER\(isLiteral/u),
      expect.stringMatching(/^NOT TRIED .*-1 read as 0/u),
      expect.stringContaining('With no case: 1 (1 filter). Not tried: 1 (1 number).'),
      NOT_TAKEN,
    ]);
  });

  it('names rows of VALUES that it cannot tell apart as not tried', async () => {
    const { exitCode, errors } = await run(
      query(`${TITLE} VALUES ?bad { "Read the terms" +1 } FILTER(?title = ?bad)`),
      [OTHER_TITLE],
    );

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual([
      expect.stringMatching(/^NOT TRIED .* row of VALUES .*cannot be told apart/u),
      expect.stringContaining('With no case: 0. Not tried: 1 (1 row of VALUES).'),
      NOT_TAKEN,
    ]);
  });

  it('names a number that is not whole as not tried', async () => {
    const { exitCode, errors } = await run(query(`${TITLE} FILTER(STRLEN(?title) < 14.5)`), [
      OTHER_TITLE,
    ]);

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual([
      expect.stringMatching(/^NO CASE .* sign .*< read as <= /u),
      expect.stringMatching(/^NOT TRIED .* number .*14\.5 in .*no whole number/u),
      expect.stringContaining('With no case: 1 (1 sign). Not tried: 1 (1 number).'),
      NOT_TAKEN,
    ]);
  });

  it('finds a case for what changes the message alone where the case has the message', async () => {
    const counts = `SELECT ?subject ?severity ?message WHERE {
      { SELECT ?subject (COUNT(?word) AS ?words) WHERE {
          ${TITLE} FILTER(${READ}) VALUES ?word { "a" "b" } FILTER(?word != "b")
        } GROUP BY ?subject }
      BIND(sh:Violation AS ?severity) BIND(STR(?words) AS ?message) }`;
    const files = {
      [`/repo/${ONTOLOGY}/queries/rules/tried.rq`]: `PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
${counts}`,
    };
    const looked = { ...OTHER_TITLE, says: { [WORK]: '1' } };

    expect(withNoCase(await run(files, [OTHER_TITLE]))).toContain('filter: FILTER(?word != "b")');
    expect(withNoCase(await run(files, [looked]))).not.toContain('filter: FILTER(?word != "b")');
  });

  it('gives the line and the column that a part starts on', async () => {
    const { errors } = await run(query(`${TITLE}\nFILTER(${READ})\nFILTER(isLiteral(?title))`), [
      OTHER_TITLE,
    ]);

    expect(errors.join('\n')).toContain('queries/rules/tried.rq:6:1 | filter | ');
  });
});

describe('the command', () => {
  it('ends with 1 for a part that could not be tried, and counts it in the last line', () => {
    const part = { rule: 'tried', file: 'queries/rules/tried.rq', kind: 'filter', says: 'FILTER' };
    const { exitCode, errors } = printRun({
      rules: 1,
      parts: 2,
      found: [{ ...part, at: '4:3', notTried: 'it is no query' }],
    });

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual([
      'NOT TRIED | tried | queries/rules/tried.rq:4:3 | filter | FILTER | it is no query',
      expect.stringContaining('With no case: 0. Not tried: 1 (1 filter).'),
      NOT_TAKEN,
    ]);
  });

  it.each<[string, readonly string[], string]>([
    [
      'a case that is wrong with the whole rule',
      ['--rule', 'tried'],
      'tried, refused 1, does not end as it says',
    ],
    ['a name that is no rule', ['--rule', 'nowhere'], 'nowhere is no shape and no query'],
    ['a flag that it does not know', ['--bogus'], 'Usage: '],
  ])('ends with 2 for %s', async (_, argv, said) => {
    const { exitCode, errors } = await run(
      shape('sh:path plan:title ; sh:minCount 1'),
      [OTHER_TITLE],
      { argv },
    );

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toContain(said);
  });
});

describe('a set with a file that cannot be read whole', () => {
  it('is run with what can be read of it, and holds what the rule finds and is not certain', async () => {
    const untitled = query(
      '?subject a plan:WorkPlan . FILTER NOT EXISTS { ?subject plan:title ?title }',
    );
    const misspelt = {
      changes: [change('title: Write the terms', 'titel: Write the terms')],
      also: [`unknown-key at ${WORK}`],
      notCertain: [`tried at ${WORK}`],
    };

    expect(await run(untitled, [NO_TITLE], { twins: [misspelt] })).toStrictEqual({
      exitCode: 0,
      output: [expect.stringMatching(/^parts: OK /u), NOT_TAKEN],
      errors: [],
    });
  });
});
