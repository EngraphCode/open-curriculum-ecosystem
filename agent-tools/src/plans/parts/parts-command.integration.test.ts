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

/** Try the parts of the one rule in these files, with these cases. */
const run = async (
  files: Files,
  refused: readonly unknown[],
  ...argv: readonly string[]
): Promise<CommandResult> =>
  runPartsCommand({
    argv: argv.length === 0 ? ['--rule', 'tried'] : argv,
    cwd: '/repo',
    fileSystem: treeOf({
      ...ontologyTree,
      ...caseFiles,
      ...files,
      [`/repo/${CASES}/rules/proofs.json`]: JSON.stringify({
        cases: [{ rule: 'tried', refused, twins: [TWIN] }],
      }),
    }),
  });

/** The kind and the text of each part that has no case. */
const withNoCase = ({ errors }: CommandResult): readonly string[] =>
  errors
    .filter((line) => line.startsWith('NO CASE | tried | '))
    .map((line) => line.split(' | ').slice(3).join(': '));

describe('the parts of a shape', () => {
  const titled = shape('sh:path plan:title ; sh:minCount 1 ; sh:pattern "^Write"');

  it('ends with 0 where a case misses each of them', async () => {
    expect(await run(titled, [NO_TITLE, OTHER_TITLE])).toMatchObject({ exitCode: 0, errors: [] });
  });

  it('names the one that no case misses, with its rule and its file', async () => {
    const { exitCode, errors } = await run(titled, [NO_TITLE]);

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual([
      'NO CASE | tried | shapes/tried.ttl | pattern | sh:pattern "^Write" on title',
      expect.stringContaining('With no case: 1 (1 pattern). Not tried: 0.'),
    ]);
  });

  it.each<[string, string, readonly unknown[], readonly string[]]>([
    [
      'inside the shapes that a shape joins',
      `sh:or ( [ sh:path plan:title ; sh:minCount 1 ; sh:maxCount 1 ]
               [ sh:path plan:nothing ; sh:minCount 1 ] )`,
      [NO_TITLE],
      ['maxCount: sh:maxCount "1" on title'],
    ],
    [
      'inside the shapes that a shape joins, where each has a case',
      `sh:or ( [ sh:path plan:title ; sh:minCount 1 ; sh:maxCount 1 ]
               [ sh:path plan:nothing ; sh:minCount 1 ] )`,
      [NO_TITLE, TWO_TITLES],
      [],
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
         rdf:type plan:title plan:version plan:serves plan:hasCriterion plan:agreedAt plan:lineCount
         plan:characterCount plan:pageHeading plan:summary plan:contentMark plan:substanceMark
         plan:frontMatterCount plan:readFrom plan:filePath )`,
      [ONE_MORE_SECTION],
      [],
    ],
  ])('finds those %s', async (_, says, refused, parts) => {
    const found = await run(shape(says), refused);

    expect(withNoCase(found)).toStrictEqual(parts);
    expect(found.exitCode).toBe(parts.length === 0 ? 0 : 1);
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
        `number: 3 read as 4 in (${READ} && STRLEN(?title) > 3)`,
        `number: 3 read as 2 in (${READ} && STRLEN(?title) > 3)`,
      ],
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
    ]);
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
    ]);
  });

  it.each<[string, readonly string[], string]>([
    ['a case that is wrong with the whole rule', [], 'tried, refused 1, does not end as it says'],
    ['a name that is no rule', ['--rule', 'nowhere'], 'nowhere is no shape and no query'],
    ['a flag that it does not know', ['--bogus'], 'Usage: '],
  ])('ends with 2 for %s', async (_, argv, said) => {
    const { exitCode, errors } = await run(
      shape('sh:path plan:title ; sh:minCount 1'),
      [OTHER_TITLE],
      ...argv,
    );

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toContain(said);
  });
});
