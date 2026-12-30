import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import {
  BRANCH,
  LOCAL_TIP,
  LOCAL_WORLD,
  mergedLocally,
  MINT_ANSWERING,
  MINT_FAILING,
  refRead,
  REMOTE_TIP,
  REMOTE_WORLD,
  runRetire,
  type GitWorld,
} from './test-helpers/retire-cli-double.js';
import { keptHead, pullNode, pullPage } from './test-helpers/retire-pull-requests-double.js';

/**
 * `merge-bot retire` through the front door where pull requests decide. A
 * run that must not reach the token that deletes has a mint that fails for
 * it, so its outcome shows it. What changes between the proof and the delete
 * runs against real git in `merge-bot-retire-pull-requests.smoke.ts`.
 */

const CITED = 'the comment that closed it';
const RUN = ['--branch', BRANCH, '--json'];

/** The branch only on the remote, off the default. */
const REMOTE_ONLY: GitWorld = {
  ...REMOTE_WORLD,
  readings: ok({
    ...mergedLocally(BRANCH),
    local: undefined,
    tracking: undefined,
    remote: { sha: REMOTE_TIP, onBase: false },
  }),
};
const CLOSED = { from: pullPage([pullNode(7)]), kept: new Map([keptHead(7, REMOTE_TIP)]) };

describe('merge-bot retire, by a pull request', () => {
  it('retires a local branch that a closed pull request keeps, with no citation, and reports the proof', async () => {
    const world: GitWorld = {
      ...LOCAL_WORLD,
      readings: ok({
        ...mergedLocally(BRANCH),
        tracking: undefined,
        local: { sha: LOCAL_TIP, onBase: false },
      }),
    };
    const run = await runRetire(RUN, world, {
      pullRequests: { from: pullPage([pullNode(7)]), kept: new Map([keptHead(7, LOCAL_TIP)]) },
    });

    expect(run.exit).toBe(0);
    expect(JSON.parse(run.out)).toMatchObject({
      kind: 'retired',
      proofs: { local: { kind: 'pull-request', number: 7, state: 'closed', base: 'main' } },
    });
  });

  it('refuses the remote branch of a closed one with no citation, and goes on to its delete with one', async () => {
    const options = {
      pullRequests: CLOSED,
      mint: MINT_ANSWERING,
      graphql: refRead(REMOTE_TIP),
    };
    const uncited = await runRetire(RUN, REMOTE_ONLY, options);
    const cited = await runRetire([...RUN, '--abandoned-by', CITED], REMOTE_ONLY, options);

    expect(uncited.exit).toBe(3);
    expect(uncited.out).toContain('--abandoned-by');
    // This GitHub never applies the delete, so asking for it ends in this failure.
    expect(cited.exit).toBe(1);
    expect(cited.out).toContain('a delete GitHub did not accept');
  });

  it('refuses a merged local branch while a pull request from it is open', async () => {
    const run = await runRetire(RUN, LOCAL_WORLD, {
      pullRequests: { from: pullPage([pullNode(12, { state: 'OPEN' })]) },
    });

    expect(run.exit).toBe(3);
    expect(run.out).toContain('#12');
  });

  it('fails with exit 1, deleting nothing, on a partial answer with errors', async () => {
    const run = await runRetire(RUN, LOCAL_WORLD, {
      pullRequests: { from: { ...pullPage([]), errors: [{ message: 'timed out' }] } },
    });

    expect(run.exit).toBe(1);
    expect(JSON.parse(run.out)).toMatchObject({ kind: 'failed' });
    expect(run.out).toContain('timed out');
  });

  it('fails with exit 1, deleting nothing, when the token that reads cannot be minted', async () => {
    const run = await runRetire(RUN, LOCAL_WORLD, { readMint: MINT_FAILING });

    expect(run.exit).toBe(1);
    expect(JSON.parse(run.out)).toMatchObject({ kind: 'failed' });
  });
});
