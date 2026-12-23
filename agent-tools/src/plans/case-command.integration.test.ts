/** Proves, over a tree in memory, that a run of every case reads all that stands under `cases/`, or refuses it by name. */

import { describe, expect, it } from 'vitest';

import { runCaseCommand } from './case-command.js';
import type { CommandResult } from './command-result.js';
import { answerQueries } from './test-helpers/answer-queries.js';
import {
  deliveryPlanText,
  NOW,
  ontologyFiles,
  shapesFile,
  workPlanText,
} from './test-helpers/samples.js';
import { treeOf } from './test-helpers/tree.js';

type Tree = Readonly<Record<string, string>>;

const ONTOLOGY = '/repo/.agent/ontologies/planning';
const CASES = `${ONTOLOGY}/cases`;
const PROOF = 'alpha/work-plan.md [hasProof]';
const badProof = { 'proof-kind': { severity: 'error', places: [PROOF] } };

/** Two rules that ask for no time, the base set, and one case that breaks a rule. */
const files: Tree = {
  [`${ONTOLOGY}/context.jsonld`]: ontologyFiles.context.text,
  [`${ONTOLOGY}/planning.ttl`]: ontologyFiles.terms.map(({ text }) => text).join('\n'),
  [`${ONTOLOGY}/themes.ttl`]: '',
  ...Object.fromEntries(
    ontologyFiles.shapes.map(({ path, text }) => [`${ONTOLOGY}/shapes/${path}`, text]),
  ),
  [`${CASES}/base/themes.ttl`]: '',
  [`${CASES}/base/alpha/delivery-plan.md`]: deliveryPlanText,
  [`${CASES}/base/alpha/work-plan.md`]: workPlanText(),
  [`${CASES}/rules/one/case.json`]: JSON.stringify({ rows: [7], breaks: badProof }),
  [`${CASES}/rules/one/alpha/work-plan.md`]: workPlanText({ proofKind: 'hope' }),
};

async function run(more: Tree, ...argv: readonly string[]): Promise<CommandResult> {
  return runCaseCommand({ argv, cwd: '/repo', fileSystem: treeOf({ ...files, ...more }) });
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

    expect(await run({ ...rule, [`${ONTOLOGY}/themes.ttl`]: mark })).toMatchObject({ exitCode: 0 });
    const { errors } = await run({ ...rule, [`${CASES}/base/themes.ttl`]: mark });
    expect(errors.join('\n')).toContain('no-mark (error) at in no plan (https://example.org/t)');
  });
});

const list = (rows: readonly number[], rules: object): Tree => ({
  [`${CASES}/lists/stage-1.json`]: JSON.stringify({ rows, rules }),
});

describe('the lists', () => {
  it('hold a run of every case, and say which they were', async () => {
    const { exitCode, output } = await run(list([7], { 'proof-kind': 'error' }));

    expect(exitCode).toBe(0);
    expect(output.join('\n')).toContain('Held to lists/stage-1.json.');
  });

  it('say so when there is none', async () => {
    expect((await run({})).output.join('\n')).toContain('Held to no list.');
  });

  it('fail a run that leaves something out, though each case is as expected', async () => {
    const { exitCode, errors } = await run(list([7, 8], { 'edge-kind': 'error' }));

    expect(exitCode).toBe(1);
    expect(errors.join('\n')).toContain('row 8 has no case');
    expect(errors.join('\n')).toContain('no case breaks the rule edge-kind');
    expect(errors.join('\n')).toContain('the rule proof-kind is on no list');
  });

  it('do not hold a run of the cases that are asked for', async () => {
    expect(await run(list([8], {}), '--cases', 'one')).toMatchObject({ exitCode: 0 });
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
  const right = 'Errors (1)\n- alpha/work-plan.md (Write the terms) [hasProof]: proof-kind\n';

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
    'ready.txt': `Ready (1)\n- ${WORK_PLAN}\n`,
    'not-ready.txt': 'Not ready (0)\nnone\n',
    'nobody-acting.txt': `Stated with nobody acting (2)
- ${DELIVERY_PLAN}: has ready work and nothing taken
- ${WORK_PLAN}: taken by Ash since 2026-01-01T09:00:00Z, and not closed
`,
    'waiting.txt': 'Waiting on work elsewhere (0)\nnone\n',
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
    const acting = `Stated with nobody acting (1)\n- ${DELIVERY_PLAN}: has ready work and nothing taken`;

    expect(await run(answerCase(before, { 'nobody-acting.txt': acting }))).toMatchObject({
      exitCode: 0,
    });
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

describe('what has no place under cases', () => {
  it.each([
    'notes.md',
    'part/work.json',
    'base/notes.md',
    'base/alpha/late.txt',
    'rules/notes.md',
    'rules/one/alpha/late.txt',
    'parts/notes.md',
    'lists/stage-3.json',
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
