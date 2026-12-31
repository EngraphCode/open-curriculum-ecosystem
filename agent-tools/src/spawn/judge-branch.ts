import { err, ok, type Result } from '@oaknational/result';

import { diskCloneBranches } from '../hook-policy/clone-branches.js';
import { REPO_ROOT } from '../hook-policy/policy-loader.js';
import { loadPolicySnapshot } from '../hook-policy/policy-snapshot.js';
import { judgeNewBranches, unpushedReason } from '../hook-policy/unpushed-refusal.js';

/**
 * Whether a spawn may make its branch, by the rule that the command guard holds a new branch to.
 *
 * @packageDocumentation
 */

/** Asks whether a branch may be made in the clone at `home`: what there is to say of a yes, or why not. */
export type JudgeBranch = (
  branch: string,
  home: string,
) => Promise<Result<string | undefined, Error>>;

/** Judge the branch by the policy of this checkout. A branch that is there already is no new one. */
export const judgeSpawnBranch: JudgeBranch = async (branch, home) => {
  const decision = await judgeNewBranches(
    () => [{ name: branch, folder: home }],
    { kind: 'allow' },
    {
      getSnapshot: () => loadPolicySnapshot(),
      cloneBranches: diskCloneBranches(REPO_ROOT, process.env),
    },
  );
  if (decision.kind === 'deny-unpushed-branches') {
    return err(new Error(unpushedReason(decision.over)));
  }
  return ok(decision.kind === 'allow' ? decision.note : undefined);
};
