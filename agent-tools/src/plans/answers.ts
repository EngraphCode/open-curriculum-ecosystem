/**
 * Which work is ready, what blocks the rest, and what is stated with nobody
 * acting on it: the rows of the answer queries, joined.
 *
 * What a query already says is not judged again here.
 *
 * @packageDocumentation
 */

import type { Row } from '@oaknational/graph-validate';
import { ok, type Result } from '@oaknational/result';

import {
  readActing,
  readBlocked,
  readLivePlan,
  readNamed,
  readRows,
  readServes,
  type ActingRow,
  type AnswerError,
  type BlockedRow,
  type Blocker,
  type LivePlan,
  type NamedPlan,
  type Origins,
  type PlanName,
  type ServesRow,
} from './answer-rows.js';
import { mapOf, type PlanMap } from './plan-map.js';

/** The rows of the answer queries. */
export interface AnswerRows {
  readonly candidates: readonly Row[];
  /** Those of every `blocked-*.rq`. */
  readonly blocked: readonly Row[];
  readonly livePlans: readonly Row[];
  readonly acting: readonly Row[];
  readonly serves: readonly Row[];
}

/** A work plan and one thing that blocks it. */
export interface NotReady {
  readonly plan: PlanName;
  readonly blocker: Blocker;
}

/** A plan that is stated, and why nobody acts on it. */
export interface NobodyActing {
  readonly plan: PlanName;
  readonly why: ActingRow['why'] | { readonly reason: 'ready-not-taken' | 'nothing-moving' };
}

/** The answers to the two questions, and the map. */
export interface Answers {
  /** In the order in which the work is to be taken up. */
  readonly ready: readonly PlanName[];
  readonly notReady: readonly NotReady[];
  readonly nobodyActing: readonly NobodyActing[];
  /** Those of `notReady` that wait on another live plan, or on a pull request. */
  readonly waiting: readonly NotReady[];
  readonly map: PlanMap;
}

/** The rows, read. */
interface ReadAnswers {
  readonly candidates: readonly NamedPlan[];
  readonly blocked: readonly BlockedRow[];
  readonly livePlans: readonly LivePlan[];
  readonly acting: readonly ActingRow[];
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
  const acting = readRows(rows.acting, (row) => readActing(row, origins));
  if (!acting.ok) {
    return acting;
  }
  const serves = readRows(rows.serves, (row) => readServes(row, origins));
  return serves.ok
    ? ok({
        candidates: candidates.value,
        blocked: blocked.value,
        livePlans: livePlans.value,
        acting: acting.value,
        serves: serves.value,
      })
    : serves;
}

/** The work plans that wait on work elsewhere, by themselves or through another. */
function waitingElsewhere(blocked: readonly BlockedRow[]): ReadonlySet<string> {
  const waiting = new Set(blocked.filter(({ elsewhere }) => elsewhere).map(({ plan }) => plan));
  // A set also gives what is added to it on the way, and each plan once, so a ring of waits ends.
  for (const waited of waiting) {
    for (const { plan } of blocked.filter(({ other }) => other === waited)) {
      waiting.add(plan);
    }
  }
  return waiting;
}

/** The delivery plan that a work plan is counted in: the one whose slot it takes, or else the one that it serves. */
const deliveryPlanOf = ({ slot, parent }: ServesRow): string | undefined => slot ?? parent;

/** The live delivery plans in which nothing happens, each with why. */
function stillPlans(
  { livePlans, serves }: ReadAnswers,
  ready: ReadonlySet<string>,
  waiting: ReadonlySet<string>,
): readonly NobodyActing[] {
  const withReadyWork = new Set(
    serves.filter(({ address }) => ready.has(address)).map(deliveryPlanOf),
  );
  return livePlans.flatMap(({ address, name, open, taken }): readonly NobodyActing[] => {
    if (taken > 0) {
      return [];
    }
    if (withReadyWork.has(address)) {
      return [{ plan: name, why: { reason: 'ready-not-taken' } }];
    }
    const held = serves.filter(
      (plan) => deliveryPlanOf(plan) === address && waiting.has(plan.address),
    );
    const isHeld = open <= new Set(held.map((plan) => plan.address)).size;
    return isHeld ? [] : [{ plan: name, why: { reason: 'nothing-moving' } }];
  });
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
  const { acting, serves } = read.value;
  const candidates = new Map(read.value.candidates.map(({ address, name }) => [address, name]));
  const blocked = read.value.blocked.filter(({ plan }) => candidates.has(plan));
  const held = new Set(blocked.map(({ plan }) => plan));
  const ready = [...candidates].filter(([address]) => !held.has(address));
  const toNotReady = ({ plan, blocker }: BlockedRow): readonly NotReady[] => {
    const name = candidates.get(plan);
    return name === undefined ? [] : [{ plan: name, blocker }];
  };
  const still = stillPlans(
    read.value,
    new Set(ready.map(([address]) => address)),
    waitingElsewhere(blocked),
  );
  return ok({
    ready: ready.map(([, name]) => name),
    notReady: blocked.flatMap(toNotReady),
    nobodyActing: [...acting.map(({ name, why }) => ({ plan: name, why })), ...still],
    waiting: blocked.filter(({ elsewhere }) => elsewhere).flatMap(toNotReady),
    map: mapOf(serves),
  });
}
