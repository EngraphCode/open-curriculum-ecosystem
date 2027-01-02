import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { caseFile } from './case-form.js';
import { withBlocks } from './shared-blocks.js';

const A = 'alpha/a.md';

/** A file of cases with one rule in it, which has these changes in its refusal and those in its twin. */
const fileOf = (blocks: object, changes: readonly unknown[], twin: readonly unknown[] = []) =>
  caseFile.parse({
    ...blocks,
    cases: [{ rule: 'some-rule', refused: [{ at: [A], changes }], twins: [twin] }],
  });

const TEXTS = { texts: { 'old yes': 'agreed: {yes}\n' } };
const STEPS = { steps: { 'a goes': [{ remove: A }, { mainHeldThis: true }] } };

describe('the blocks that the cases of a file share', () => {
  it('stand in the place of their names, and leave the name of an id as it is', () => {
    const file = fileOf(
      { ...TEXTS, ...STEPS },
      [{ in: A, from: 'x{{old yes}}', to: '' }, { do: 'a goes' }],
      [{ write: A, text: '{{old yes}}' }],
    );

    expect(unwrap(withBlocks(file))).toStrictEqual([
      {
        rule: 'some-rule',
        refused: [
          {
            at: [A],
            asksAt: [],
            also: [],
            alsoAsks: [],
            notCertain: [],
            says: {},
            changes: [
              { in: A, from: 'xagreed: {yes}\n', to: '' },
              { remove: A },
              { mainHeldThis: true },
            ],
          },
        ],
        twins: [
          {
            changes: [{ write: A, text: 'agreed: {yes}\n' }],
            also: [],
            alsoAsks: [],
            notCertain: [],
          },
        ],
      },
    ]);
  });

  it('are put into the changes that are shared too', () => {
    const steps = { 'a says yes': [{ write: A, text: '{{old yes}}' }] };
    const [one] = unwrap(withBlocks(fileOf({ ...TEXTS, steps }, [{ do: 'a says yes' }])));

    expect(one?.refused[0]?.changes).toStrictEqual([{ write: A, text: 'agreed: {yes}\n' }]);
  });

  it.each<[string, object, readonly unknown[], string]>([
    [
      'a text that is not there',
      {},
      [{ write: A, text: '{{old yes}}' }],
      'a case names "texts: old yes", and there is no such block',
    ],
    [
      'changes that are not there',
      {},
      [{ do: 'a goes' }],
      'a case names "steps: a goes", and there is no such block',
    ],
    ['a text that nobody uses', TEXTS, [{ remove: A }], 'no case uses the block "texts: old yes"'],
    ['changes that nobody uses', STEPS, [{ remove: A }], 'no case uses the block "steps: a goes"'],
    [
      'a text that names another',
      { texts: { one: '{{one}}' } },
      [{ write: A, text: '{{one}}' }],
      'the block "texts: one" names another, and a text holds none',
    ],
  ])('are refused for %s', (_, blocks, changes, error) => {
    expect(withBlocks(fileOf(blocks, changes))).toStrictEqual({ ok: false, error });
  });
});
