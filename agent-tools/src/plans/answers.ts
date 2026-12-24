/**
 * What is in progress, what was taken long ago, which work is ready, what blocks
 * the rest, and what is stated with nobody acting on it: the rows of the answer
 * queries, joined.
 *
 * What a query already says is not judged again here.
 *
 * @packageDocumentation
 */

import type { Row } from '@oaknational/graph-validate';
import { ok, type Result } from '@oaknational/result';

import {
  readLivePlan,
  readNamed,
  readRows,
  readServes,
  readTaken,
  type AnswerError,
  type LivePlan,
  type NamedPlan,
  type Origins,
  type PlanName,
  type ServesRow,
  type TakenRow,
} from './answer-rows.js';
import { readBlocked, type BlockedRow, type Blocker } from './blocked-rows.js';
import { mapOf, type PlanMap } from './plan-map.js';
import { stillPlans, type StillPlan } from './still-plans.js';

/** The rows of the answer queries. */
export interface AnswerRows {
  readonly candidates: readonly Row[];
  /** Those of every `blocked-*.rq`. */
  readonly blocked: readonly Row[];
  readonly livePlans: readonly Row[];
  readonly taken: readonly Row[];
  readonly acting: readonly Row[];
  readonly serves: readonly Row[];
}

/** A work plan that is taken, and by whom and since when. */
export interface TakenWork {
  readonly plan: PlanName;
  readonly detail: string;
}

/** A live delivery plan, how many of its work plans are not taken, taken and closed, and those taken. */
interface LiveWork {
  readonly plan: PlanName;
  readonly notTaken: number;
  readonly taken: number;
  readonly closed: number;
  readonly work: readonly TakenWork[];
}

/** What is taken, under the live delivery plans and under none. */
interface InProgress {
  readonly live: readonly LiveWork[];
  readonly apart: readonly TakenWork[];
}

/** A work plan and each thing that blocks it. */
export interface NotReady {
  readonly plan: PlanName;
  readonly blockers: readonly Blocker[];
}

/** A plan that is stated, and why nobody acts on it. */
export interface NobodyActing {
  readonly plan: PlanName;
  readonly why: { readonly reason: 'no-live-plan' } | StillPlan['why'];
}

/** What is in progress, the answers to the two questions, and the map. */
export interface Answers {
  readonly inProgress: InProgress;
  /** What somebody has to ask about; it is in progress too. */
  readonly takenLongAgo: readonly TakenWork[];
  /** In the order in which the work is to be taken up. */
  readonly ready: readonly PlanName[];
  readonly notReady: readonly NotReady[];
  readonly nobodyActing: readonly NobodyActing[];
  readonly map: PlanMap;
}

/** The rows, read. */
interface ReadAnswers {
  readonly candidates: readonly NamedPlan[];
  readonly blocked: readonly BlockedRow[];
  readonly livePlans: readonly LivePlan[];
  readonly taken: readonly TakenRow[];
  readonly acting: readonly NamedPlan[];
  readonly serves: readonly ServesRow[];
}

function readAll(rows: AnswerRows, origins: Origins): Result<ReadAnswers, AnswerError> {
  const candidates = readRows(rows.candidates, (row) => readNamed(row, 'candidates.rq', origins));
  if (!candidates.ok) {
    return candidates;
  }
  const blocked = readRows(rows.blocked, (row) => readBlocked(row, origins));
  if (!blocked.ok) {
    return blocked;
  }
  const livePlans = readRows(rows.livePlans, (row) => readLivePlan(row, origins));
  if (!livePlans.ok) {
    return livePlans;
  }
  const taken = readRows(rows.taken, (row) => readTaken(row, origins));
  if (!taken.ok) {
    return taken;
  }
  const acting = readRows(rows.acting, (row) => readNamed(row, 'acting.rq', origins));
  if (!acting.ok) {
    return acting;
  }
  const serves = readRows(rows.serves, (row) => readServes(row, origins));
  return serves.ok
    ? ok({
        candidates: candidates.value,
        blocked: blocked.value,
        livePlans: livePlans.value,
        taken: taken.value,
        acting: acting.value,
        serves: serves.value,
      })
    : serves;
}

const toWork = ({ name, detail }: TakenRow): TakenWork => ({ plan: name, detail });

/** What is taken, each under the live delivery plans that it is counted in. */
function inProgressOf({ livePlans, taken }: ReadAnswers): InProgress {
  const live = new Set(livePlans.map(({ address }) => address));
  return {
    live: livePlans.map((plan) => ({
      plan: plan.name,
      notTaken: plan.open,
      taken: plan.taken,
      closed: plan.closed,
      work: taken.filter(({ under }) => under === plan.address).map(toWork),
    })),
    apart: taken.filter(({ under }) => under === undefined || !live.has(under)).map(toWork),
  };
}

/**
 * Join the rows of the answer queries.
 *
 * A blocked row about a work plan that is no candidate is passed over: that one
 * is taken or closed, or is in no live plan, so it is neither ready nor not.
 */
export function answersOf(rows: AnswerRows, origins: Origins): Result<Answers, AnswerError> {
  const read = readAll(rows, origins);
  if (!read.ok) {
    return read;
  }
  const { acting, serves, taken } = read.value;
  const unserved = acting.map(({ name }): NobodyActing => ({
    plan: name,
    why: { reason: 'no-live-plan' },
  }));
  const candidates = new Map(read.value.candidates.map(({ address, name }) => [address, name]));
  const blocked = read.value.blocked.filter(({ plan }) => candidates.has(plan));
  const held = new Set(blocked.map(({ plan }) => plan));
  const ready = [...candidates].filter(([address]) => !held.has(address));
  const notReady = [...candidates].filter(([address]) => held.has(address));
  const still = stillPlans({
    ...read.value,
    blocked,
    ready: new Set(ready.map(([address]) => address)),
  });
  return ok({
    inProgress: inProgressOf(read.value),
    takenLongAgo: taken.filter(({ longAgo }) => longAgo).map(toWork),
    ready: ready.map(([, name]) => name),
    notReady: notReady.map(([address, name]) => ({
      plan: name,
      blockers: blocked.filter(({ plan }) => plan === address).map(({ blocker }) => blocker),
    })),
    nobodyActing: [...unserved, ...still],
    map: mapOf(serves),
  });
}
