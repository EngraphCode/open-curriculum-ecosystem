/** Proves, over a tree in memory, that a run of every case reads all that stands under `cases/`, or refuses it by name. */

import { describe, expect, it } from 'vitest';

import { runCaseCommand } from './case-command.js';
import type { CommandResult } from './command-result.js';
import { answerQueries } from './test-helpers/answer-queries.js';
import { provedUnder } from './test-helpers/proved.js';
import {
  deliveryPlanText,
  NOW,
  ontologyFiles,
  shapesFile,
  workPlanText,
} from './test-helpers/samples.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';

type Tree = Readonly<Record<string, string>>;

const ONTOLOGY = '/repo/.agent/ontologies/planning';
const CASES = `${ONTOLOGY}/cases`;
const PROOF = 'alpha/work-plan.md [proofs]';
const badProof = { 'proof-kind': { severity: 'error', places: [PROOF] } };

/** Two rules that ask for no time, with what proves them, the base set, and one case that breaks a rule. */
const files: Tree = {
  [`${ONTOLOGY}/context.jsonld`]: ontologyFiles.context.text,
  [`${ONTOLOGY}/planning.ttl`]: ontologyFiles.terms.map(({ text }) => text).join('\n'),
  [`${ONTOLOGY}/themes.ttl`]: '',
  ...Object.fromEntries(
    ontologyFiles.shapes.map(({ path, text }) => [`${ONTOLOGY}/shapes/${path}`, text]),
  ),
  [`${ONTOLOGY}/queries/rules/.DS_Store`]: '',
  ...provedUnder(CASES),
  [`${CASES}/base/themes.ttl`]: '',
  [`${CASES}/base/alpha/delivery-plan.md`]: deliveryPlanText,
  [`${CASES}/base/alpha/work-plan.md`]: workPlanText(),
  [`${CASES}/rules/one/case.json`]: JSON.stringify({ rows: [7], breaks: badProof }),
  [`${CASES}/rules/one/alpha/work-plan.md`]: workPlanText({ proofKind: 'hope' }),
};

async function runOver(tree: Tree, ...argv: readonly string[]): Promise<CommandResult> {
  return runCaseCommand({ argv, cwd: '/repo', fileSystem: treeOf(tree) });
}

async function run(more: Tree, ...argv: readonly string[]): Promise<CommandResult> {
  return runOver({ ...files, ...more }, ...argv);
}

const partsFile = (...entries: readonly object[]): Tree => ({
  [`${CASES}/parts/work.json`]: JSON.stringify(entries),
});
const kindPart = {
  file: 'alpha/work-plan.md',
  part: 'criteria.0.proofs.0.kind',
  change: 'remove',
  breaks: badProof,
};

describe('the run of every case', () => {
  it('takes in the parts, one by one', async () => {
    const edge = { ...kindPart, part: 'edges.0.kind', change: { set: 'maybe' } };
    const { exitCode, errors } = await run(partsFile(kindPart, edge));

    expect(exitCode).toBe(1);
    expect(errors[0]).toContain('1 of 3 case(s)');
    expect(errors[1]).toContain('parts/work.json [1]: edges.0.kind of alpha/work-plan.md');
  });

  it('cannot be made with a part that is not there', async () => {
    const { exitCode, errors } = await run(partsFile({ ...kindPart, part: 'gone' }));

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^bad-parts: parts\/work\.json \[0\]: gone /u);
  });

  it('reads the themes of the base set in place of those of the ontology', async () => {
    const shapes = shapesFile(
      'marks.ttl',
      `ps:no-mark a sh:NodeShape ; sh:targetSubjectsOf plan:mark ; sh:nodeKind sh:Literal ;
        sh:message "nothing is marked" .`,
    );
    const mark = '<https://example.org/t> <https://example.org/oce/planning#mark> "x" .';
    const rule = { [`${ONTOLOGY}/shapes/marks.ttl`]: shapes.text };

    const inOntology = { ...rule, [`${ONTOLOGY}/themes.ttl`]: mark };
    expect(await run(inOntology, '--cases', 'one')).toMatchObject({ exitCode: 0 });
    const inBase = { ...rule, [`${CASES}/base/themes.ttl`]: mark };
    const { errors } = await run(inBase, '--cases', 'one');
    expect(errors.join('\n')).toContain('no-mark (error) at in no plan (https://example.org/t)');
  });
});

const list = (rows: readonly number[], rules: object): Tree => ({
  [`${CASES}/lists/stage-1.json`]: JSON.stringify({ rows, rules }),
});

describe('the lists', () => {
  it('hold a run of every case, and say which they were', async () => {
    const { exitCode, output } = await run({});

    expect(exitCode).toBe(0);
    expect(output.join('\n')).toContain('Held to lists/stage-1.json.');
  });

  it('hold no run of the cases that are asked for, which says so', async () => {
    const { exitCode, output } = await run(list([8], {}), '--cases', 'one');

    expect(exitCode).toBe(0);
    expect(output.join('\n')).toContain('Held to no list.');
  });

  it('fail a run that leaves something out, though each case is as expected', async () => {
    const { exitCode, errors } = await run(list([8], { 'proof-kind': 'error', gone: 'error' }));

    expect(exitCode).toBe(1);
    const said = errors.join('\n');
    expect(said).toContain('row 8 has no case');
    expect(said).toContain('no case breaks the rule gone');
    expect(said).toContain('the rule edge-kind is on no list');
    expect(said).toContain('the row 7 is on no list, and the case "one" cites it');
  });

  it('fail a run that leaves out a rule of a list beside the first, whatever its name', async () => {
    const { exitCode, errors } = await run({
      [`${CASES}/lists/states.json`]: JSON.stringify({ rows: [], rules: { gone: 'error' } }),
    });

    expect(exitCode).toBe(1);
    expect(errors.join('\n')).toContain('no case breaks the rule gone');
  });

  it('fail a run where the ontology has a rule that no case breaks and no list asks for', async () => {
    const shape = shapesFile(
      'forgotten.ttl',
      `ps:gathers-parts a sh:NodeShape ; sh:targetNode plan:nothing ;
        sh:property ps:forgotten-shape .
      ps:forgotten-shape a sh:PropertyShape ; sh:path plan:title ; sh:maxCount 1 ;
        sh:message "nobody proves this" .`,
    );
    const query = `SELECT ?subject ?severity ?message
      { ?subject <https://example.org/a> ?severity, ?message }`;
    const { exitCode, errors } = await run({
      [`${ONTOLOGY}/shapes/${shape.path}`]: shape.text,
      [`${ONTOLOGY}/queries/rules/forgotten-query.rq`]: query,
    });

    expect(exitCode).toBe(1);
    const said = errors.join('\n');
    expect(said).toContain('the rule forgotten-query is on no list, and no case breaks it');
    expect(said).toContain('the rule forgotten-shape is on no list, and no case breaks it');
    expect(said).not.toContain('gathers-parts');
  });

  it('cannot be used when one is not in its form', async () => {
    const { exitCode, errors } = await run({ [`${CASES}/lists/stage-2.json`]: '{}' });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^bad-list: lists\/stage-2\.json /u);
  });
});

describe('the expected prints', () => {
  const folder = `${CASES}/prints/two`;
  const printCase = (errors: string): Tree => ({
    [`${folder}/case.json`]: JSON.stringify({ rows: [], breaks: badProof }),
    [`${folder}/alpha/work-plan.md`]: workPlanText({ proofKind: 'hope' }),
    [`${folder}/errors.txt`]: errors,
  });
  const right = 'Errors (1)\n- alpha/work-plan.md#c1 (Write the terms) [proofs]: proof-kind\n';

  it('are compared with what is printed', async () => {
    expect(await run(printCase(right))).toMatchObject({ exitCode: 0 });

    const { exitCode, errors } = await run(printCase(right.replace('Write', 'Read')));
    expect(exitCode).toBe(1);
    expect(errors.slice(1)).toStrictEqual([
      '  two',
      expect.stringContaining('errors.txt line 2: expected'),
    ]);
  });

  it('are found by the name of their case, as the cases of the rules are', async () => {
    expect(await run(printCase(right), '--cases', 'two,one')).toMatchObject({
      exitCode: 0,
      output: [expect.stringContaining('OK (2 case(s) as expected)')],
    });
  });

  it('leave a query with no one set, where a case of a rule has the same name', async () => {
    const twins = {
      ...printCase(right),
      [`${CASES}/rules/two/case.json`]: JSON.stringify({ rows: [], passes: true }),
      '/scratch/titles.rq': 'SELECT ?plan { ?plan ?of ?title }',
    };
    const { exitCode, errors } = await run(
      twins,
      '--query',
      '/scratch/titles.rq',
      '--cases',
      'two',
    );

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^two-cases: .*"two"/u);
  });

  it('are refused in a case of the rules', async () => {
    const { exitCode, errors } = await run({ [`${CASES}/rules/one/errors.txt`]: right });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^stray-file: The case "one": errors\.txt /u);
  });
});

describe('the expected answers', () => {
  const folder = `${CASES}/prints/three`;
  const queries: Tree = Object.fromEntries(
    Object.entries(answerQueries).map(([name, text]) => [
      `${ONTOLOGY}/queries/answers/${name}`,
      text,
    ]),
  );
  const answerCase = (expectation: object, prints: Tree): Tree => ({
    ...queries,
    [`${folder}/case.json`]: JSON.stringify({ rows: [], ...expectation }),
    ...Object.fromEntries(
      Object.entries(prints).map(([name, text]) => [`${folder}/${name}`, text]),
    ),
  });
  const passes = { now: NOW, passes: true };
  const WORK_PLAN = 'Write the terms (alpha/work-plan.md)';
  const DELIVERY_PLAN = 'The terms (alpha/delivery-plan.md)';
  const right: Tree = {
    'in-progress.txt': `In progress (1 live delivery plan)
- ${DELIVERY_PLAN}: 1 not taken, 0 taken, 0 closed
  - ${WORK_PLAN}: taken by Ash since 2026-01-01T09:00:00Z
`,
    'taken-long-ago.txt': `Taken long ago: ask (1)\n- ${WORK_PLAN}: taken by Ash since 2026-01-01T09:00:00Z, and not closed\n`,
    'ready.txt': `Ready (1)\n- ${WORK_PLAN}\n`,
    'not-ready.txt': 'Not ready (0)\nnone\n',
    'nobody-acting.txt': `Stated with nobody acting (1)
- ${DELIVERY_PLAN}: has ready work and nothing taken
`,
    'map.txt': `What serves what (2)\n- Restores\n  - ${DELIVERY_PLAN}\n    - ${WORK_PLAN}\n`,
  };

  it('are compared, each section with its own file', async () => {
    expect(await run(answerCase(passes, right))).toMatchObject({ exitCode: 0 });
  });

  it.each(Object.keys(right))('are refused for another line in %s', async (file) => {
    const { exitCode, errors } = await run(answerCase(passes, { ...right, [file]: 'Other (0)' }));

    expect(exitCode).toBe(1);
    expect(errors.join('\n')).toContain(`${file} line 1: expected "Other (0)", and "`);
  });

  it('are asked for at the time of the case', async () => {
    const before = { ...passes, now: '2025-01-01T09:00:00Z' };
    const none = { 'taken-long-ago.txt': 'Taken long ago: ask (0)\nnone' };

    expect(await run(answerCase(before, none))).toMatchObject({ exitCode: 0 });
  });

  it('are refused in a case that gives no time', async () => {
    const { exitCode, errors } = await run(answerCase({ passes: true }, right));

    expect(exitCode).toBe(1);
    expect(errors.join('\n')).toContain('case.json has no "now"');
  });

  it('are none, not even a heading, where a plan could not be read', async () => {
    const refused = {
      now: NOW,
      breaks: { 'no-front-matter': { severity: 'error', places: ['alpha/work-plan.md'] } },
    };
    const files = {
      ...answerCase(refused, { 'ready.txt': 'Ready (0)' }),
      [`${folder}/alpha/work-plan.md`]: 'no front matter',
    };
    const { exitCode, errors } = await run(files);

    expect(exitCode).toBe(1);
    expect(errors.slice(2)).toStrictEqual([
      '    - ready.txt line 1: expected "Ready (0)", and nothing is printed',
    ]);
  });

  it('cannot be compared without every answer query', async () => {
    const files = Object.fromEntries(
      Object.entries(answerCase(passes, right)).filter(([file]) => !file.endsWith('/serves.rq')),
    );
    const { exitCode, errors } = await run(files);

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^missing-file: .*serves\.rq /u);
  });

  it('are refused by the name of the query that cannot be asked', async () => {
    const files = {
      ...answerCase(passes, right),
      [`${ONTOLOGY}/queries/answers/serves.rq`]: 'ASK {}',
    };
    const { exitCode, errors } = await run(files);

    expect(exitCode).toBe(1);
    expect(errors.join('\n')).toContain('not-a-select: serves.rq: ');
  });
});

const without = (gone: string): Tree =>
  Object.fromEntries(Object.entries(files).filter(([file]) => !file.includes(gone)));

describe('what has to be there', () => {
  it.each(['/shapes/', '/queries/rules/', '/cases/parts/', '/cases/lists/'])(
    'is named when it is gone: %s',
    async (folder) => {
      const { exitCode, errors } = await runOver(without(folder));

      expect(exitCode).toBe(2);
      expect(errors.map(withSlashes).join('\n')).toBe(
        `missing-file: ${ONTOLOGY}${folder.slice(0, -1)} is not there.`,
      );
    },
  );

  it('is the first list, though the second is there', async () => {
    const { exitCode, errors } = await runOver({
      ...without('stage-1.json'),
      [`${CASES}/lists/stage-2.json`]: JSON.stringify({ rows: [], rules: {} }),
    });

    expect(exitCode).toBe(2);
    expect(errors.map(withSlashes).join('\n')).toBe(
      `missing-file: ${CASES}/lists/stage-1.json is not there.`,
    );
  });
});

describe('what has no place under cases', () => {
  it.each([
    'notes.md',
    'part/work.json',
    'base/notes.md',
    'base/alpha/late.txt',
    'rules/notes.md',
    'rules/one/alpha/late.txt',
    'parts/notes.md',
    'lists/notes.md',
    'prints/errors.txt',
  ])('is refused by name: %s', async (file) => {
    const { exitCode, errors } = await run({ [`${CASES}/${file}`]: '[]' });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^stray-file: /u);
    expect(errors.join('\n')).toContain(file.startsWith('part/') ? 'part' : file.split('/').at(-1));
  });

  it.each(['', 'base/', 'base/alpha/', 'rules/', 'rules/one/', 'parts/', 'lists/', 'prints/'])(
    'is passed over when macOS left it: %s.DS_Store',
    async (folder) => {
      expect(await run({ [`${CASES}/${folder}.DS_Store`]: '' })).toMatchObject({ exitCode: 0 });
    },
  );
});
