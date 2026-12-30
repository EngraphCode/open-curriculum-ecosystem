import { err, ok, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { CommandContext } from './look.js';
import { headsInClone } from './unpushed.js';

const NOW = new Date('2000-01-01T10:00:00.000Z');
const HEADS = { defaultBranch: 'main', branches: ['main', 'topic'], commits: ['1111', '2222'] };

/** A clone in which each verb of git answers as given. */
function cloneThat(answer: (verb: string, args: readonly string[]) => Result<string, string>) {
  const context: CommandContext = {
    cwd: '/clone',
    environment: {},
    now: () => NOW,
    endsAt: new Date('2000-01-01T10:00:03.000Z'),
    run: ({ args }) => Promise.resolve(answer(args[2] ?? '', args.slice(3))),
  };
  return context;
}

describe('the heads that a clone has', () => {
  it('leaves out each head whose commit the clone lacks, and says how many', async () => {
    const context = cloneThat((verb, args) =>
      verb === 'rev-list' && args.includes('--ignore-missing') ? ok('1111\n') : err('unasked'),
    );
    expect(await headsInClone('/clone', HEADS, context)).toStrictEqual(
      ok({ heads: { ...HEADS, commits: ['1111'] }, leftOut: 1 }),
    );
  });

  it('asks nothing where GitHub has no branch', async () => {
    const none = { defaultBranch: undefined, branches: [], commits: [] };
    const context = cloneThat(() => err('unasked'));
    expect(await headsInClone('/clone', none, context)).toStrictEqual(
      ok({ heads: none, leftOut: 0 }),
    );
  });

  it('says why where git fails', async () => {
    const context = cloneThat(() => err('git ended with 128'));
    expect(await headsInClone('/clone', HEADS, context)).toStrictEqual(err('git ended with 128'));
  });
});
