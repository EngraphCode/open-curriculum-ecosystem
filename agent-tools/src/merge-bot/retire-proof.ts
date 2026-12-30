import type { DefaultBranchReading } from './retire-parse.js';

/**
 * The two proofs `merge-bot retire` accepts for a tip, and what an open pull
 * request forbids. Pure: the readings of git and of GitHub in, a proof or a
 * refusal out.
 *
 * A tip is proven by ancestry (it is on the default branch), or by a pull
 * request of the bot's own repository that is finished, had this branch as
 * its head, and whose `refs/pull/N/head` equals the tip exactly. One that
 * only contains the commit proves nothing.
 */

/** A pull request with the branch's name as its head, as GitHub reads it. */
export interface HeadPullRequest {
  readonly number: number;
  readonly state: 'OPEN' | 'CLOSED' | 'MERGED';
  /** The branch it merged, or would have merged, into. */
  readonly base: string;
  /** Whether its head is in the bot's repository; unknown when GitHub names no head repository. */
  readonly headRepository: 'same' | 'other' | 'unknown';
  /** `refs/pull/N/head`, read from GitHub; undefined where it was not read. */
  readonly keptHead: string | undefined;
}

/** What GitHub says of the pull requests of one branch: every one of them, never a first page. */
export interface PullRequestReadings {
  /** The default branch as GitHub names it; undefined when it names none. */
  readonly defaultBranch: string | undefined;
  /** Every pull request, in any state, with the branch's name as its head. */
  readonly heads: readonly HeadPullRequest[];
  /** The numbers of the open pull requests into the branch. */
  readonly openInto: readonly number[];
}

/** A tip as read: its sha, and whether it is an ancestor of the default branch's tip. */
export interface TipState {
  readonly sha: string;
  readonly onBase: boolean;
}

/** The proof by a pull request that GitHub keeps the tip of. */
export interface PullRequestProof {
  readonly kind: 'pull-request';
  readonly number: number;
  readonly state: 'merged' | 'closed';
  readonly base: string;
}

/** What one tip rests on. */
export type Proof = { readonly kind: 'ancestor' } | PullRequestProof;

/** Whether a pull request is finished, of the bot's repository, and keeps exactly this sha. */
function keeps(pull: HeadPullRequest, sha: string): boolean {
  return pull.state !== 'OPEN' && pull.headRepository === 'same' && pull.keptHead === sha;
}

/** Whether a proof stands only with a citation: a pull request that did not merge into the present default branch. */
export function asksForCitation(proof: Proof, defaultBranch: string): boolean {
  return (
    proof.kind === 'pull-request' && !(proof.state === 'merged' && proof.base === defaultBranch)
  );
}

/** The proof of one tip that asks least, or undefined when it has none. */
export function proofOf(tip: TipState, pulls: PullRequestReadings): Proof | undefined {
  if (tip.onBase) {
    return { kind: 'ancestor' };
  }
  const kept = pulls.heads.filter((pull) => keeps(pull, tip.sha));
  const merged = kept.filter((pull) => pull.state === 'MERGED');
  const best = merged.find((pull) => pull.base === pulls.defaultBranch) ?? merged[0] ?? kept[0];
  return best === undefined
    ? undefined
    : {
        kind: 'pull-request',
        number: best.number,
        state: best.state === 'MERGED' ? 'merged' : 'closed',
        base: best.base,
      };
}

/** Whether a proof made at `sha` still reads the same in a later reading of the pull requests. */
export function proofStands(proof: Proof, sha: string, pulls: PullRequestReadings): boolean {
  return (
    proof.kind === 'ancestor' ||
    pulls.heads.some(
      (pull) =>
        pull.number === proof.number &&
        pull.base === proof.base &&
        pull.state === (proof.state === 'merged' ? 'MERGED' : 'CLOSED') &&
        keeps(pull, sha),
    )
  );
}

const listed = (numbers: readonly number[]): string =>
  numbers.map((number) => `#${String(number)}`).join(', ');

/**
 * Why the pull requests forbid any delete, whatever proves the tips: one is
 * open from this branch, or into it, or GitHub names another default branch
 * than the one the tips were proven on. An open one of a fork that uses the
 * same name is not this branch's; one whose head repository GitHub does not
 * name may be, so it refuses.
 */
export function pullRequestRefusal(
  base: DefaultBranchReading,
  pulls: PullRequestReadings,
): string | undefined {
  if (pulls.defaultBranch !== base.name) {
    return `GitHub names ${pulls.defaultBranch ?? 'no branch'} as the default of the bot's repository, not ${base.name} as origin does; re-run`;
  }
  const open = pulls.heads.filter((pull) => pull.state === 'OPEN');
  const own = open.filter((pull) => pull.headRepository === 'same');
  if (own.length > 0) {
    return `pull request ${listed(own.map((pull) => pull.number))} is open from this branch; finish it first`;
  }
  const untold = open.filter((pull) => pull.headRepository === 'unknown');
  if (untold.length > 0) {
    return `pull request ${listed(untold.map((pull) => pull.number))} is open from a branch of this name, and GitHub does not say in which repository; finish it first`;
  }
  return pulls.openInto.length > 0
    ? `pull request ${listed(pulls.openInto)} is open into this branch; finish it or change its base first`
    : undefined;
}

/** A pull-request proof in words: `closed pull request #7 into main`. */
export function describePullRequest(proof: PullRequestProof): string {
  return `${proof.state} pull request #${String(proof.number)} into ${proof.base}`;
}
