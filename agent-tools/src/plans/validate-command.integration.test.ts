/** Proves, over a tree in memory, what the entry does beside the run of the cases: the themes, and one query. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { provedUnder } from './test-helpers/proved.js';
import { deliveryPlanText, NOW, ontologyFiles, workPlanText } from './test-helpers/samples.js';
import { treeOf } from './test-helpers/tree.js';
import { runValidateCommand } from './validate-command.js';

type Tree = Readonly<Record<string, string>>;

const ONTOLOGY = '/repo/.agent/ontologies/planning';
const CASES = `${ONTOLOGY}/cases`;
const PAGE = '/repo/.agent/plans/impact-areas.md';
const theme = (wording: string): string =>
  `<https://example.org/t> a <http://www.w3.org/2004/02/skos/core#Concept> ;
    <http://www.w3.org/2000/01/rdf-schema#label> "soil" ;
    <http://www.w3.org/2004/02/skos/core#definition> "${wording}" .`;

const files: Tree = {
  [PAGE]: '| Area | What it covers |\n| --- | --- |\n| `soil` | What seeds grow in |\n',
  [`${ONTOLOGY}/context.jsonld`]: ontologyFiles.context.text,
  [`${ONTOLOGY}/planning.ttl`]: ontologyFiles.terms.map(({ text }) => text).join('\n'),
  [`${ONTOLOGY}/themes.ttl`]: theme('What seeds grow in'),
  ...Object.fromEntries(
    ontologyFiles.shapes.map(({ path, text }) => [`${ONTOLOGY}/shapes/${path}`, text]),
  ),
  [`${ONTOLOGY}/queries/rules/.DS_Store`]: '',
  ...provedUnder(CASES),
  [`${CASES}/base/themes.ttl`]: '',
  [`${CASES}/base/alpha/delivery-plan.md`]: deliveryPlanText,
  [`${CASES}/rules/one/case.json`]: JSON.stringify({ rows: [7], passes: true }),
  [`${CASES}/rules/one/alpha/work-plan.md`]: workPlanText(),
};

async function run(more: Tree, ...argv: readonly string[]): Promise<CommandResult> {
  return runValidateCommand({ argv, cwd: '/repo', fileSystem: treeOf({ ...files, ...more }) });
}

describe('the list of themes', () => {
  const changed = { [`${ONTOLOGY}/themes.ttl`]: theme('What trees grow in') };
  const wrongCase = {
    [`${CASES}/rules/one/case.json`]: JSON.stringify({
      rows: [],
      breaks: { gone: { severity: 'error', places: ['alpha'] } },
    }),
  };

  it('is compared with the page in the run of the cases', async () => {
    const { exitCode, output, errors } = await run({});

    expect(exitCode).toBe(0);
    expect(output).toStrictEqual([
      expect.stringContaining('OK (3 case(s) as expected)'),
      expect.stringMatching(/^themes: OK /u),
    ]);
    expect(errors).toStrictEqual([]);
  });

  it('fails the run by itself, though each case is as expected', async () => {
    const { exitCode, errors } = await run(changed);

    expect(exitCode).toBe(1);
    expect(errors.join('\n')).toContain('What trees grow in');
  });

  it('hides no fault of a case, and is hidden by none', async () => {
    const { exitCode, errors } = await run({ ...changed, ...wrongCase });

    expect(exitCode).toBe(1);
    expect(errors.join('\n')).toContain('expected and not found: gone');
    expect(errors.join('\n')).toContain('What trees grow in');
  });

  it.each([
    ['the cases could not be run', { ...changed, [`${CASES}/notes.md`]: '' }],
    ['the themes could not be compared', { ...wrongCase, [PAGE]: '' }],
  ])('leaves the higher exit code where %s', async (_, more) => {
    expect(await run(more)).toMatchObject({ exitCode: 2 });
  });

  it.each([
    ['--help', 0],
    ['--bogus', 2],
  ])('is not looked at for %s', async (flag, code) => {
    const { exitCode, output, errors } = await run(changed, flag);

    expect(exitCode).toBe(code);
    expect([...output, ...errors].join('\n')).not.toContain('What trees grow in');
  });
});

describe('--query', () => {
  const PREFIX = 'PREFIX plan: <https://example.org/oce/planning#>';
  const queries = {
    '/tmp/titles.rq': `${PREFIX} SELECT ?title { ?p plan:title ?title }`,
    '/tmp/taken.rq': `${PREFIX} SELECT ?title {
      ?p plan:title ?title ; plan:takenAt ?at . FILTER(?at < <urn:value:now>) }`,
  };
  const ofTitles = ['--query', '/tmp/titles.rq'];
  const ofTaken = ['--query', '/tmp/taken.rq'];

  it('prints the rows of a query over the base set, and runs no case', async () => {
    expect(await run(queries, ...ofTitles)).toStrictEqual({
      exitCode: 0,
      output: ['Rows (1)', '- ?title "The terms"'],
      errors: [],
    });
  });

  it('reads the set of the case that is asked for', async () => {
    const { output } = await run(queries, ...ofTitles, '--cases', 'one');

    expect(new Set(output)).toStrictEqual(
      new Set(['Rows (2)', '- ?title "The terms"', '- ?title "Write the terms"']),
    );
  });

  it('hands the query the time that is given', async () => {
    const argv = [...ofTaken, '--cases', 'one', '--now'];

    expect((await run(queries, ...argv, NOW)).output[0]).toBe('Rows (1)');
    expect((await run(queries, ...argv, '2025-01-01T09:00:00Z')).output[0]).toBe('Rows (0)');
  });

  it('prints what the loader refuses, and no row', async () => {
    const bad = { [`${CASES}/rules/one/alpha/work-plan.md`]: 'no front matter' };
    const { exitCode, output, errors } = await run(
      { ...queries, ...bad },
      ...ofTitles,
      '--cases',
      'one',
    );

    expect(exitCode).toBe(1);
    expect(output).toStrictEqual([]);
    expect(errors[1]).toMatch(/^- alpha\/work-plan\.md: /u);
  });

  it.each([
    ['a query that is not there', ['--query', '/tmp/gone.rq'], 'missing-file: '],
    ['a case that is not there', [...ofTitles, '--cases', 'gone'], 'missing-file: '],
    ['a time that it does not ask for', [...ofTitles, '--now', NOW], 'unused-value: '],
    ['no time where it asks for one', ofTaken, 'unbound-value: '],
    ['two cases', [...ofTitles, '--cases', 'one,two'], 'Invalid flags: --query '],
    ['two queries', [...ofTitles, ...ofTaken], 'Invalid flags: --query is given twice'],
    ['two times', [...ofTaken, '--now', NOW, '--now', NOW], 'Invalid flags: --now is given twice'],
    ['rules, which it does not run', [...ofTitles, '--shapes', 'none'], 'Invalid flags: --query '],
    ['a time with no zone', [...ofTaken, '--now', '2026-01-02'], 'Invalid flags: --now '],
    ['a time and no query', ['--now', NOW], 'Invalid flags: --now '],
  ])('ends with 2 for %s, and says why', async (_, argv, said) => {
    const { exitCode, output, errors } = await run(queries, ...argv);

    expect(exitCode).toBe(2);
    expect(output).toStrictEqual([]);
    expect(errors[0]).toContain(said);
  });
});
