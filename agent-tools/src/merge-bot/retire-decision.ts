import type { DefaultBranchReading } from './retire-parse.js';
import {
  asksForCitation,
  describePullRequest,
  proofOf,
  proofStands,
  pullRequestRefusal,
  type Proof,
  type PullRequestReadings,
  type TipState,
} from './retire-proof.js';

/**
 * The retire decision: every reading `merge-bot retire` gathered, in; a
 * refusal, "nothing to retire", or a delete plan, out. Pure, so every refusal
 * and every outcome word is proven in one place without git.
 *
 * The plan is the ONLY way to name a delete. A `PlannedDelete` is an
 * instance of a class this module does not export, and its ES-private fields
 * make the type nominal: no object literal satisfies it. The delete functions
 * accept only planned entries, so no sha that the decision did not prove can
 * reach `update-ref` or the remote delete, whatever order a caller runs
 * things in.
 */

/** One ref the decision proved, with the sha it was proven at and the proof. */
class Planned {
  readonly #ref: string;
  readonly #expectedSha: string;
  readonly #proof: Proof;

  constructor(ref: string, expectedSha: string, proof: Proof) {
    this.#ref = ref;
    this.#expectedSha = expectedSha;
    this.#proof = proof;
  }

  /** The full refname to delete. */
  get ref(): string {
    return this.#ref;
  }

  /** The sha the ref was proven at; the compare-and-swap's expected value. */
  get expectedSha(): string {
    return this.#expectedSha;
  }

  /** What the delete rests on. */
  get proof(): Proof {
    return this.#proof;
  }
}

export type PlannedDelete = Planned;

/** Everything the decision reads. A tip that does not exist is undefined. */
export interface RetireReadings {
  readonly branch: string;
  readonly base: DefaultBranchReading;
  /** `refs/heads/<branch>`. */
  readonly local: TipState | undefined;
  /** `refs/remotes/origin/<branch>`, as cached before any fetch. */
  readonly tracking: TipState | undefined;
  /** The remote's `refs/heads/<branch>`, as the probe read it. */
  readonly remote: TipState | undefined;
  /** Worktrees (by basename) that have the branch checked out or mid-rebase or bisect. */
  readonly inUseBy: readonly string[];
  /** Other existing refs whose names equal this branch's when case is ignored. */
  readonly caseCollisions: readonly string[];
  /** The branch's own local or tracking refs that are symbolic. */
  readonly symbolic: readonly string[];
}

/** The names to delete. Only the decision builds one. */
export interface RetirePlan {
  readonly remote: PlannedDelete | undefined;
  readonly tracking: PlannedDelete | undefined;
  readonly local: PlannedDelete | undefined;
  /** Where the branch was said to be abandoned, as the caller cites it. */
  readonly abandonedBy: string | undefined;
}

export type RetireDecision =
  | { readonly kind: 'refused'; readonly reason: string }
  | { readonly kind: 'absent' }
  | { readonly kind: 'plan'; readonly plan: RetirePlan };

/** A refusal decided before the tips are looked at, or undefined when none applies. */
function standingRefusal(readings: RetireReadings): string | undefined {
  if (readings.branch.toLowerCase() === readings.base.name.toLowerCase()) {
    return `"${readings.branch}" is the repository's default branch; it is never retired`;
  }
  if (readings.symbolic.length > 0) {
    return `${readings.symbolic.join(', ')} is a symbolic ref, which this command does not retire; retire it by hand`;
  }
  if (readings.caseCollisions.length > 0) {
    return `"${readings.branch}" matches ${readings.caseCollisions.join(', ')} when case is ignored; on a case-insensitive filesystem a delete could land on either, so retire it by hand`;
  }
  if (readings.inUseBy.length > 0) {
    return `"${readings.branch}" is in use in worktree ${readings.inUseBy.join(', ')}; remove that worktree (or prune it) first`;
  }
  return undefined;
}

const TIP_LABELS = [
  ['local', 'the local branch'],
  ['tracking', 'the cached tracking ref'],
  ['remote', 'the remote branch'],
] as const;

type Refused = Extract<RetireDecision, { kind: 'refused' }>;

/** What git's readings settle alone, before GitHub is asked: a refusal, nothing to retire, or undefined. */
export function decideFromGit(
  readings: RetireReadings,
): Exclude<RetireDecision, { kind: 'plan' }> | undefined {
  const standing = standingRefusal(readings);
  if (standing !== undefined) {
    return { kind: 'refused', reason: standing };
  }
  return TIP_LABELS.every(([key]) => readings[key] === undefined) ? { kind: 'absent' } : undefined;
}

/** The proof of each existing tip, or the refusal of the first that has none. */
function proveTips(
  readings: RetireReadings,
  pulls: PullRequestReadings,
): Omit<RetirePlan, 'abandonedBy'> | Refused {
  const { branch, base } = readings;
  const plan: Record<'local' | 'tracking' | 'remote', PlannedDelete | undefined> = {
    local: undefined,
    tracking: undefined,
    remote: undefined,
  };
  for (const [key, label] of TIP_LABELS) {
    const tip = readings[key];
    if (tip === undefined) {
      continue;
    }
    const proof = proofOf(tip, pulls);
    if (proof === undefined) {
      return {
        kind: 'refused',
        reason: `${label} is at ${tip.sha}, which is not an ancestor of ${base.name}@${base.sha}, nor exactly the head of a merged or closed pull request of this branch: it may hold commits kept nowhere else; surface it, never delete it`,
      };
    }
    const ref = `refs/${key === 'tracking' ? 'remotes/origin' : 'heads'}/${branch}`;
    plan[key] = new Planned(ref, tip.sha, proof);
  }
  return plan;
}

/** Why the remote delete needs a citation, or undefined when its proof stands without one. */
function citationRefusal(
  remote: PlannedDelete | undefined,
  { base }: RetireReadings,
): string | undefined {
  const proof = remote?.proof;
  return proof?.kind === 'pull-request' && asksForCitation(proof, base.name)
    ? `the remote branch rests on ${describePullRequest(proof)}, so its work is not shown to be on ${base.name}; give --abandoned-by <where it was said>: a place that can be cited, where somebody with the standing to say so abandoned it explicitly`
    : undefined;
}

/** Decide what to retire, from git's readings, GitHub's pull requests and the caller's citation. */
export function decideRetirement(
  readings: RetireReadings,
  pulls: PullRequestReadings,
  abandonedBy?: string,
): RetireDecision {
  const early = decideFromGit(readings);
  if (early !== undefined) {
    return early;
  }
  const open = pullRequestRefusal(readings.base, pulls);
  if (open !== undefined) {
    return { kind: 'refused', reason: open };
  }
  const proven = proveTips(readings, pulls);
  if ('kind' in proven) {
    return proven;
  }
  const uncited = abandonedBy === undefined ? citationRefusal(proven.remote, readings) : undefined;
  if (uncited !== undefined) {
    return { kind: 'refused', reason: uncited };
  }
  return { kind: 'plan', plan: { ...proven, abandonedBy } };
}

/** The deletes a plan names, in the order they run. */
const plannedDeletes = (plan: RetirePlan): readonly PlannedDelete[] =>
  [plan.remote, plan.tracking, plan.local].filter((target) => target !== undefined);

/** The numbers of the pull requests that a plan's deletes rest on. */
export function pullRequestsRestedOn(plan: RetirePlan): ReadonlySet<number> {
  return new Set(
    plannedDeletes(plan).flatMap(({ proof }) =>
      proof.kind === 'pull-request' ? [proof.number] : [],
    ),
  );
}

/** Why a plan no longer holds against the pull requests read again just before its deletes, or undefined. */
export function pullRequestChange(
  plan: RetirePlan,
  base: DefaultBranchReading,
  pulls: PullRequestReadings,
): string | undefined {
  const open = pullRequestRefusal(base, pulls);
  if (open !== undefined) {
    return open;
  }
  const fallen = plannedDeletes(plan).find(
    ({ proof, expectedSha }) => !proofStands(proof, expectedSha, pulls),
  );
  return fallen?.proof.kind === 'pull-request'
    ? `the ${describePullRequest(fallen.proof)} no longer reads as it did when it proved ${fallen.expectedSha}; re-run`
    : undefined;
}
