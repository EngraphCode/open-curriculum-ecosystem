/** Proves that the cases come to the same in shares as in one, and that a share that is lost, cut short or empty is no pass. */

import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { BAD_PROOF, caseFiles, ontologyTree, CASES, TWIN } from '../test-helpers/ontology-tree.js';
import { treeOf } from '../test-helpers/tree.js';
import type { CommandResult } from '../command-result.js';
import { inOrder } from '../in-order.js';
import { runCasesCommand } from './cases-command.js';
import { joinShares, partOf, WHOLE, type RunShares, type Share } from './share-cases.js';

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
  async (choice, share, runShare) =>
    Promise.all(
      Array.from({ length: of }, async (_, at) => runShare(choice, partOf(share, { at, of }))),
    );

/** Run the command once for each of so many shares, as CI does on a runner for each. */
const onRunners = async (of: number): Promise<readonly CommandResult[]> =>
  Promise.all(
    Array.from({ length: of }, async (_, at) =>
      runCasesCommand({ ...input, argv: ['--share', `${String(at)}/${String(of)}`] }, inShares(2)),
    ),
  );

/** One of two shares of the three: it has the places 0 and 2. */
const FIRST: Share = { at: 0, of: 2 };

/** What a run gives that judged these places, of three. */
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
    expect(joinShares([judgedAt(0, 2), judgedAt(1)], WHOLE)).toStrictEqual(
      ok({ sets: 3, rules: 1, judges: 3, judged: 3, wrong: ['line 0', 'line 1', 'line 2'] }),
    );
  });

  it.each<[string, Share, Parameters<typeof joinShares>[0]]>([
    ['no share', WHOLE, []],
    ['a share that is lost', WHOLE, [judgedAt(0, 2)]],
    ['a set that two shares judged', WHOLE, [judgedAt(0, 2), judgedAt(1, 2)]],
    ['a place of the share that was not judged', FIRST, [judgedAt(0)]],
    ['a place of another share', FIRST, [judgedAt(0, 1, 2)]],
    ['the places of another share alone', FIRST, [judgedAt(1)]],
    ['a share that has no place', { at: 3, of: 4 }, [judgedAt()]],
  ])('are an error with %s', (_, share, shares) => {
    expect(joinShares(shares, share)).toMatchObject({ ok: false, error: { name: 'defect' } });
  });

  // The runners do not see each other, so what they come to together is proved here, for any number of them.
  it.each([1, 2, 3, 4, 5])('are every case once on %i runners', async (of) => {
    const whole = await runCasesCommand(input);
    const runs = await onRunners(of);

    expect(runs.flatMap(({ errors }) => errors).toSorted(inOrder)).toStrictEqual(
      whole.errors.toSorted(inOrder),
    );
  });

  it('fail on a runner that has no case to judge', async () => {
    const runs = await onRunners(6);

    expect(runs.map(({ exitCode }) => exitCode)).toContain(2);
    expect(runs.flatMap(({ errors }) => errors).join('\n')).toContain('has no case');
  });
});

describe('the share that a run is asked for', () => {
  it('says that it is one, and how much of the whole it judged', async () => {
    const fileSystem = treeOf({ ...ontologyTree, ...caseFiles });
    const { exitCode, output } = await runCasesCommand({
      ...input,
      fileSystem,
      argv: ['--share', '1/2'],
    });

    expect(exitCode).toBe(0);
    expect(output[0]).toBe(
      'cases, share 1/2 alone: OK (2 of 5 checks. All the shares: 1 rules, 3 sets of plans).',
    );
  });

  it.each(['4/4', '0/0', '1', '-1/4', '0/4/1', 'a/b', '', '0.5/4', ' 0/4'])(
    'is refused as "%s"',
    async (share) => {
      const { exitCode, errors } = await runCasesCommand({ ...input, argv: [`--share=${share}`] });

      expect(exitCode).toBe(2);
      expect(errors.join('\n')).toContain('Usage: ');
    },
  );

  it.each(['--rule=proof-kind', '--family=proofs'])('is refused beside %s', async (choice) => {
    const { exitCode, errors } = await runCasesCommand({
      ...input,
      argv: ['--share', '0/2', choice],
    });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toContain('Usage: ');
  });
});
