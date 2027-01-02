/** Proves, over a tree in memory, that a relation which finds nothing is seen by its own cases, and each part of it too. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from '../command-result.js';
import { runPartsCommand } from '../parts/parts-command.js';
import {
  BAD_PROOF,
  CASES,
  caseFiles,
  ONTOLOGY,
  ontologyTree,
} from '../test-helpers/ontology-tree.js';
import { DELIVERY_PLAN, WORK_PLAN } from '../test-helpers/samples.js';
import { treeOf } from '../test-helpers/tree.js';
import { PLAN } from '../vocabulary.js';
import { runCasesCommand } from './cases-command.js';

const IN = `/repo/${ONTOLOGY}`;
const TERMS = ontologyTree[`${IN}/planning.ttl`] ?? '';
const RELATION = `PREFIX plan: <${PLAN}>
CONSTRUCT { ?above plan:carries ?below }
WHERE { ?below plan:serves ?above ; plan:title ?title . FILTER(?title != "Rest") }`;
const FACT = '{shelf} carries {label}';
const SAID = { changes: [], makes: [FACT], makesNot: ['{label} carries {shelf}'] };
const RESTING = {
  changes: [{ in: 'alpha/work-plan.md', from: 'title: Write the terms', to: 'title: Rest' }],
  makesNot: [FACT],
};

/** Twins that no relation could ever make, so that they would pass whatever it does. */
const NOT_STATEMENTS = [
  ['{lable} carries {shelf}', 'and `ground.json` has no id "lable".'],
  ['{label} carries {shlef}', 'and `ground.json` has no id "shlef".'],
  ['{label} caries {shelf}', 'and this relation makes no "caries", but "carries".'],
  ['{label} serves {shelf}', 'and this relation makes no "serves", but "carries".'],
  ['label carries {shelf}', 'which is not written as `{name} property {name}`.'],
] as const;

type Files = Readonly<Record<string, string>>;

const treeWith = (sets: readonly unknown[], more: Files = {}) =>
  treeOf({
    ...ontologyTree,
    ...caseFiles,
    [`${IN}/planning.ttl`]: `${TERMS}
plan:serves a owl:ObjectProperty . plan:carries a owl:ObjectProperty . plan:title a owl:DatatypeProperty .`,
    [`${IN}/queries/relations/carries.rq`]: RELATION,
    [`/repo/${CASES}/ground.json`]: JSON.stringify({
      now: '2026-01-02T09:00:00Z',
      places: [],
      ids: { shelf: DELIVERY_PLAN, label: WORK_PLAN },
    }),
    [`/repo/${CASES}/relations.json`]: JSON.stringify({ cases: [{ relation: 'carries', sets }] }),
    ...more,
  });

/** What the run of all the cases says of the relation alone. */
async function wrongIn(sets: readonly unknown[], more?: Files): Promise<readonly string[]> {
  const input = { argv: [], cwd: '/repo', fileSystem: treeWith(sets, more) };
  const { errors } = await runCasesCommand(input);
  return errors.filter((line) => /carr?ies|bad-case/u.test(line));
}

const partsOf = async (
  sets: readonly unknown[],
  argv: readonly string[] = ['--relation', 'carries'],
): Promise<CommandResult> => runPartsCommand({ argv, cwd: '/repo', fileSystem: treeWith(sets) });

describe('the cases of a relation', () => {
  it('pass where it makes what they say, and nothing that they rule out', async () => {
    expect(await wrongIn([SAID, RESTING])).toStrictEqual([]);
  });

  it('see a relation that finds nothing any more', async () => {
    const changed = {
      [`${IN}/queries/relations/carries.rq`]: RELATION.replace('"Rest"', '?title'),
    };

    expect(await wrongIn([SAID], changed)).toStrictEqual([
      `carries, set 1, does not make "${FACT}"`,
    ]);
  });

  it('can change the relation itself, as any file of the ontology', async () => {
    const ontology = 'queries/relations/carries.rq';
    const changes = [
      { ontology, from: '?above plan:carries ?below', to: '?below plan:carries ?above' },
    ];

    expect(await wrongIn([SAID, { ...SAID, changes }])).toStrictEqual([
      `carries, set 2, does not make "${FACT}"`,
      'carries, set 2, makes "{label} carries {shelf}"',
    ]);
  });

  it.each([
    ['there is no case of it', JSON.stringify({ cases: [] }), 'carries has no case'],
    [
      'the case is of no relation',
      JSON.stringify({ cases: [{ relation: 'caries', sets: [SAID] }] }),
      'caries is no relation, or has its cases twice',
    ],
    [
      'no set of it says that it makes anything',
      JSON.stringify({ cases: [{ relation: 'carries', sets: [RESTING] }] }),
      'no set makes anything',
    ],
  ])('are refused where %s', async (_, text, said) => {
    const errors = await wrongIn([], { [`/repo/${CASES}/relations.json`]: text });

    expect(errors.join('\n')).toContain(said);
  });

  it('are refused where a set breaks a rule', async () => {
    const [change] = BAD_PROOF.changes;
    const changes = [...RESTING.changes, change];

    expect(await wrongIn([SAID, { ...RESTING, changes }])).toStrictEqual([
      'carries, set 2, is refused by proof-kind at alpha/work-plan.md',
    ]);
  });

  it('are refused where something is found that may follow from a file not read whole', async () => {
    const broken = {
      in: 'alpha/delivery-plan.md',
      from: 'title: The terms',
      to: 'colour: red\ntitle: The terms',
    };
    const changes = [...RESTING.changes, ...BAD_PROOF.changes, broken];
    const also = ['unknown-key at alpha/delivery-plan.md'];

    expect(await wrongIn([SAID, { ...RESTING, changes, also }])).toStrictEqual([
      'carries, set 2, is told, as not certain, of proof-kind at alpha/work-plan.md',
    ]);
  });

  it('are not run where two relations in two folders have one name', async () => {
    const more = { [`${IN}/queries/relations/more/carries.rq`]: RELATION };
    const input = { argv: [], cwd: '/repo', fileSystem: treeWith([SAID, RESTING], more) };

    const { exitCode, errors } = await runCasesCommand(input);

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^name-twice: .*planning-relations#carries/u);
  });

  it.each(NOT_STATEMENTS)('are refused where a twin says %s', async (twin, why) => {
    expect(await wrongIn([{ ...SAID, makesNot: [twin] }])).toStrictEqual([
      `carries, set 1, says "${twin}", ${why}`,
    ]);
  });
});

describe('the parts of a relation', () => {
  it('each have a set that misses them', async () => {
    expect(await partsOf([SAID, RESTING])).toMatchObject({ exitCode: 0, errors: [] });
  });

  it('are named where no set misses them', async () => {
    const { exitCode, errors } = await partsOf([SAID]);

    expect(exitCode).toBe(1);
    expect(errors[0]).toMatch(
      /^NO CASE \| carries \| queries\/relations\/carries\.rq:3:\d+ \| filter \| /u,
    );
  });

  it.each(NOT_STATEMENTS)('are not tried where a twin says %s', async (twin, why) => {
    expect(await partsOf([{ ...SAID, makesNot: [twin] }, RESTING])).toMatchObject({
      exitCode: 2,
      errors: [`bad-case: carries, set 1, says "${twin}", ${why}`],
    });
  });

  it('are tried in a run of all', async () => {
    expect((await partsOf([SAID], [])).errors.join('\n')).toContain('NO CASE | carries | ');
  });

  it('are not to be had of a relation that there is not', async () => {
    expect(await partsOf([SAID], ['--relation', 'caries'])).toMatchObject({
      exitCode: 2,
      errors: ['no-relation: caries is no relation.'],
    });
  });
});
