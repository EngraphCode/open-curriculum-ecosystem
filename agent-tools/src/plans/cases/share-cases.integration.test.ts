/** Proves that the cases come to the same in shares as in one, and that a share that is lost is no pass. */

import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { BAD_PROOF, caseFiles, ontologyTree, CASES, TWIN } from '../test-helpers/ontology-tree.js';
import { treeOf } from '../test-helpers/tree.js';
import { runCasesCommand } from './cases-command.js';
import { joinShares, type RunShares } from './share-cases.js';

/** A rule whose refused set is a twin, and whose twin is refused, so that both are wrong. */
const WRONG = JSON.stringify({
  cases: [
    {
      rule: 'proof-kind',
      refused: [{ ...BAD_PROOF, changes: TWIN }],
      twins: [BAD_PROOF.changes],
    },
  ],
});

const input = {
  argv: [],
  cwd: '/repo',
  fileSystem: treeOf({
    ...ontologyTree,
    ...caseFiles,
    [`/repo/${CASES}/rules/proofs.json`]: WRONG,
  }),
};

const inShares =
  (of: number): RunShares =>
  async (choice, runShare) =>
    Promise.all(Array.from({ length: of }, async (_, at) => runShare(choice, { at, of })));

/** What a share gives that judged these places, of three. */
const judgedAt = (...places: readonly number[]): Parameters<typeof joinShares>[0][number] =>
  ok({
    sets: 3,
    rules: 1,
    judges: 3,
    judged: places.map((place) => ({ place, wrong: [`line ${String(place)}`] })),
  });

describe('the cases in shares', () => {
  it('say the same as in one, in the same order', async () => {
    const whole = await runCasesCommand(input);
    expect(whole.exitCode).toBe(1);
    expect(whole.errors.length).toBeGreaterThan(2);
    expect(await runCasesCommand(input, inShares(3))).toStrictEqual(whole);
  });

  it('are put together in the order of the cases', () => {
    expect(joinShares([judgedAt(0, 2), judgedAt(1)])).toStrictEqual(
      ok({ sets: 3, rules: 1, wrong: ['line 0', 'line 1', 'line 2'] }),
    );
  });

  it.each([
    ['no share', []],
    ['a share that is lost', [judgedAt(0, 2)]],
    ['a set that two shares judged', [judgedAt(0, 2), judgedAt(1, 2)]],
  ])('are an error with %s', (_, shares) => {
    expect(joinShares(shares)).toMatchObject({ ok: false, error: { name: 'defect' } });
  });
});
