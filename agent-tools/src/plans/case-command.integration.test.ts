/** Proves, over a tree in memory, that a run of every case reads all that stands under `cases/`, or refuses it by name. */

import { describe, expect, it } from 'vitest';

import { runCaseCommand } from './case-command.js';
import type { CommandResult } from './command-result.js';
import {
  deliveryPlanText,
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

  it('are refused for a section that is not built', async () => {
    const { exitCode, errors } = await run({ ...printCase(right), [`${folder}/map.txt`]: '' });

    expect(exitCode).toBe(1);
    expect(errors.join('\n')).toContain('map.txt cannot be compared');
  });

  it('are refused in a case of the rules', async () => {
    const { exitCode, errors } = await run({ [`${CASES}/rules/one/errors.txt`]: right });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^stray-file: The case "one": errors\.txt /u);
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
