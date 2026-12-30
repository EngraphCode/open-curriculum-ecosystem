import { ok, type Result } from '@oaknational/result';

import { realFetch } from './github-fetch.js';
import type { GithubApiFetch } from './mint-installation-token.js';
import type { PushMint } from './push-mint.js';
import type { BotIdentity } from './resolve-identity.js';
import type { RetireArgs } from './retire-args.js';
import { decideRetirement, type RetireReadings } from './retire-decision.js';
import { executePlan } from './retire-execute.js';
import type { RetireGitPort } from './retire-git-port.js';
import { readPullRequests } from './retire-pull-requests.js';
import type { RetireOutcome } from './retire-report.js';

/**
 * `merge-bot retire` from the point where a delete is due: the branch's pull
 * requests read under a token that can only read, the decision over them and
 * git's readings, and the writes. The same reader, under the same token,
 * serves the reading again just before the first delete.
 */

/** Mint one of the command's two tokens: the read-only one, or the one that deletes. */
async function mintToken(
  identity: BotIdentity,
  mint: PushMint,
  scope: 'branch-retire' | 'branch-retire-read',
): Promise<Result<string, Error>> {
  const minted = await mint({ ...identity, scope });
  return minted.ok ? ok(minted.value.token) : minted;
}

/** What the front door hands over once git's readings leave a delete due. */
export interface DueRetirement {
  readonly args: RetireArgs;
  readonly identity: BotIdentity;
  readonly input: { readonly mint: PushMint; readonly fetchImpl?: GithubApiFetch };
  readonly port: RetireGitPort;
  readonly readings: RetireReadings;
}

/** A delete is due: read the pull requests, decide, write. A read that fails stops before any delete. */
export async function retireProven(due: DueRetirement): Promise<RetireOutcome> {
  const { args, identity, input, port, readings } = due;
  const { branch, abandonedBy } = args;
  const fetchImpl = input.fetchImpl ?? realFetch();
  const token = await mintToken(identity, input.mint, 'branch-retire-read');
  if (!token.ok) {
    const reason = `minting the branch-retire-read token: ${token.error.message}; nothing was deleted`;
    return { kind: 'failed', branch, reason };
  }
  const source = { fetchImpl, token: token.value, repo: identity, branch };
  const offBase = [readings.local, readings.tracking, readings.remote].some(
    (tip) => tip?.onBase === false,
  );
  const pulls = await readPullRequests(source, () => offBase);
  if (!pulls.ok) {
    return { kind: 'failed', branch, reason: `${pulls.error.message}; nothing was deleted` };
  }
  const decision = decideRetirement(readings, pulls.value, abandonedBy);
  if (decision.kind !== 'plan') {
    return { ...decision, branch };
  }
  return executePlan(
    decision.plan,
    { branch, base: readings.base },
    {
      git: port,
      mintToken: () => mintToken(identity, input.mint, 'branch-retire'),
      readPullRequests: (refWanted) => readPullRequests(source, refWanted),
      fetchImpl,
      repo: identity,
    },
  );
}
