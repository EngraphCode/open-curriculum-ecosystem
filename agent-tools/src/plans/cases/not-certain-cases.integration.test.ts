/**
 * Proves, over a tree in memory, that a set in which a file cannot be read whole is held to all that the rules find in
 * it: what may follow from that file in `notCertain`, and all else as in any other set.
 */

import { describe, expect, it } from 'vitest';

import {
  BAD_PROOF,
  CASES,
  caseFiles,
  ONTOLOGY,
  ontologyTree,
} from '../test-helpers/ontology-tree.js';
import { treeOf } from '../test-helpers/tree.js';
import { runCasesCommand } from './cases-command.js';

const RULES = `/repo/${CASES}/rules/proofs.json`;
const PRINTS = `/repo/${CASES}/prints.json`;
const PROOFS = `/repo/${ONTOLOGY}/shapes/parts/proofs.ttl`;

/** A key that is in no plan, so that the delivery plan, which the work plan serves, is read in part. */
const BROKEN = {
  in: 'alpha/delivery-plan.md',
  from: 'title: The terms',
  to: 'colour: red\ntitle: The terms',
};
const OF_READING = 'unknown-key at alpha/delivery-plan.md';
const DOUBTED = 'proof-kind at alpha/work-plan.md';
const changes = [BROKEN, ...BAD_PROOF.changes];

/** The same fault in a plan that no link leads to from the broken one. */
const APART = [
  { copy: 'alpha/delivery-plan.md', to: 'beta/delivery-plan.md' },
  { ...BROKEN, in: 'beta/delivery-plan.md' },
  ...BAD_PROOF.changes,
];

type Files = Readonly<Record<string, string>>;

/** What a run says of the rule on proofs, with this one case and this one twin. */
async function saidOf(
  { refused = BAD_PROOF, twin }: { readonly refused?: unknown; readonly twin: unknown },
  more: Files = {},
): Promise<readonly string[]> {
  const cases = { cases: [{ rule: 'proof-kind', refused: [refused], twins: [twin] }] };
  const files = { ...ontologyTree, ...caseFiles, [RULES]: JSON.stringify(cases), ...more };
  const input = { argv: ['--rule', 'proof-kind'], cwd: '/repo', fileSystem: treeOf(files) };
  const { errors } = await runCasesCommand(input);
  return errors;
}

describe('a set with a file that cannot be read whole', () => {
  it('passes where the case names what may follow from that file', async () => {
    const twin = { changes, also: [OF_READING], notCertain: [DOUBTED] };

    expect(await saidOf({ twin })).toStrictEqual([]);
  });

  it('fails where the case does not say what may follow from that file', async () => {
    expect(await saidOf({ twin: { changes, also: [OF_READING] } })).toStrictEqual([
      `proof-kind, twin 1, is told, as not certain, of ${DOUBTED}`,
    ]);
  });

  it('fails where what the case calls not certain is not found', async () => {
    const twin = { changes: [BROKEN], also: [OF_READING], notCertain: [DOUBTED] };

    expect(await saidOf({ twin })).toStrictEqual([
      `proof-kind, twin 1, is not told, as not certain, of ${DOUBTED}`,
    ]);
  });

  it('fails where the case has it refused, and it is not certain', async () => {
    const refused = { at: BAD_PROOF.at, changes, also: [OF_READING] };

    expect(await saidOf({ refused, twin: [] })).toStrictEqual([
      `proof-kind, refused 1, is not refused by ${DOUBTED}`,
      `proof-kind, refused 1, is told, as not certain, of ${DOUBTED}`,
    ]);
  });

  it('is held to what a rule refuses in a plan that is not linked with that file', async () => {
    const also = ['unknown-key at beta/delivery-plan.md'];

    expect(await saidOf({ twin: { changes: APART, also } })).toStrictEqual([
      `proof-kind, twin 1, is refused by ${DOUBTED}`,
    ]);
    expect(await saidOf({ twin: { changes: APART, also: [...also, DOUBTED] } })).toStrictEqual([]);
  });

  it('says of what is not certain whether it asks for a review', async () => {
    const shape = ontologyTree[PROOFS] ?? '';
    const asking = { [PROOFS]: shape.replace('sh:message', 'sh:severity sh:Warning ; sh:message') };
    const refused = { asksAt: BAD_PROOF.at, changes: BAD_PROOF.changes };
    const twin = { changes, also: [OF_READING], notCertain: [`${DOUBTED}, for a review`] };

    expect(await saidOf({ refused, twin }, asking)).toStrictEqual([]);
    expect(
      await saidOf({ refused, twin: { ...twin, notCertain: [DOUBTED] } }, asking),
    ).toStrictEqual([
      `proof-kind, twin 1, is not told, as not certain, of ${DOUBTED}`,
      `proof-kind, twin 1, is told, as not certain, of ${DOUBTED}, for a review`,
    ]);
  });

  it('is held to the words of a message that is not certain', async () => {
    const refused = {
      at: ['alpha/work-plan.md'],
      changes,
      also: [OF_READING],
      notCertain: [DOUBTED],
      says: { 'alpha/work-plan.md': 'It is wrong.' },
    };

    expect(await saidOf({ refused, twin: [] })).toContain(
      `proof-kind, refused 1, is told by ${DOUBTED}: the kind of a proof is test`,
    );
  });

  it('fails in a print that says nothing of what is not certain', async () => {
    const print = { says: 'a plan is broken', changes, also: [OF_READING], sections: {} };
    const files = {
      ...ontologyTree,
      ...caseFiles,
      [PRINTS]: JSON.stringify({ prints: [print] }),
    };
    const { errors } = await runCasesCommand({ argv: [], cwd: '/repo', fileSystem: treeOf(files) });

    expect(errors).toContain(
      `The print in which a plan is broken is told, as not certain, of ${DOUBTED}`,
    );
  });
});
