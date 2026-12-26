/**
 * What the requests are, what is in progress, which work is ready, what the rest waits for, what is stated with
 * nobody acting on it, which proofs nobody writes yet, and what serves what: the rows of the answer queries, joined.
 *
 * What a query already says is not judged again here.
 *
 * @packageDocumentation
 */

import type { Row } from '@oaknational/graph-validate';
import { ok, type Result } from '@oaknational/result';

import {
  readBlocked,
  readLivePlan,
  readMapRow,
  readName,
  readRequest,
  readRows,
  readUnwrittenProof,
  type AnswerError,
  type BlockedRow,
  type LivePlan,
  type MapRow,
  type Origins,
  type PlanName,
  type RequestRow,
  type UnwrittenProof,
} from './answer-rows.js';

/** The rows of the answer queries. */
export interface AnswerRows {
  readonly requests: readonly Row[];
  readonly candidates: readonly Row[];
  readonly blocked: readonly Row[];
  readonly livePlans: readonly Row[];
  readonly idle: readonly Row[];
  readonly unwrittenProofs: readonly Row[];
  readonly map: readonly Row[];
}

/** A work plan, and each plan that it cannot run beside. */
export interface NotReady {
  readonly plan: PlanName;
  readonly blockers: readonly BlockedRow[];
}

/** A plan that is stated, and why nobody acts on it. */
export interface NobodyActing {
  readonly plan: PlanName;
  readonly why: 'nothing-ready' | 'all-ended' | 'no-live-plan';
}

/** A plan, with the plans that stand under it. */
export interface MapNode {
  readonly plan: PlanName;
  readonly state: string | undefined;
  readonly under: readonly MapNode[];
}

export interface Answers {
  readonly requests: readonly RequestRow[];
  readonly inProgress: readonly LivePlan[];
  /** In the order in which the work is to be taken up. */
  readonly ready: readonly PlanName[];
  readonly notReady: readonly NotReady[];
  readonly nobodyActing: readonly NobodyActing[];
  readonly unwrittenProofs: readonly UnwrittenProof[];
  readonly map: readonly MapNode[];
}

/** The rows, read. */
interface ReadAnswers {
  readonly requests: readonly RequestRow[];
  readonly candidates: readonly PlanName[];
  readonly blocked: readonly BlockedRow[];
  readonly livePlans: readonly LivePlan[];
  readonly idle: readonly PlanName[];
  readonly unwrittenProofs: readonly UnwrittenProof[];
  readonly map: readonly MapRow[];
}

function readAll(rows: AnswerRows, origins: Origins): Result<ReadAnswers, AnswerError> {
  const requests = readRows(rows.requests, origins, readRequest);
  if (!requests.ok) {
    return requests;
  }
  const candidates = readRows(rows.candidates, origins, (row) =>
    readName(row, origins, 'candidates.rq'),
  );
  if (!candidates.ok) {
    return candidates;
  }
  const blocked = readRows(rows.blocked, origins, readBlocked);
  if (!blocked.ok) {
    return blocked;
  }
  const livePlans = readRows(rows.livePlans, origins, readLivePlan);
  if (!livePlans.ok) {
    return livePlans;
  }
  const idle = readRows(rows.idle, origins, (row) => readName(row, origins, 'idle.rq'));
  if (!idle.ok) {
    return idle;
  }
  const unwrittenProofs = readRows(rows.unwrittenProofs, origins, readUnwrittenProof);
  if (!unwrittenProofs.ok) {
    return unwrittenProofs;
  }
  const map = readRows(rows.map, origins, readMapRow);
  return map.ok
    ? ok({
        requests: requests.value,
        candidates: candidates.value,
        blocked: blocked.value,
        livePlans: livePlans.value,
        idle: idle.value,
        unwrittenProofs: unwrittenProofs.value,
        map: map.value,
      })
    : map;
}

/**
 * Say of each candidate whether it is ready. Of two that conflict, the first in the order of the
 * work is ready, and the other is not until that one has ended.
 */
function judge(
  candidates: readonly PlanName[],
  blocked: readonly BlockedRow[],
): Pick<Answers, 'ready' | 'notReady'> {
  const ready: PlanName[] = [];
  const notReady: NotReady[] = [];
  const isAhead = ({ address }: PlanName): boolean =>
    ready.some((other) => other.address === address);
  for (const plan of candidates) {
    const blockers = blocked.filter(
      (row) => row.plan.address === plan.address && (row.reason === 'waits' || isAhead(row.other)),
    );
    if (blockers.length === 0) {
      ready.push(plan);
    } else {
      notReady.push({ plan, blockers });
    }
  }
  return { ready, notReady };
}

/** The live delivery plans in which nothing can be done, and the active strategic plans with none. */
function nobodyActing(
  { idle, livePlans, map }: ReadAnswers,
  ready: readonly PlanName[],
): readonly NobodyActing[] {
  const parents = new Map(map.map(({ plan, parent }) => [plan.address, parent]));
  const withReady = new Set(ready.map(({ address }) => parents.get(address)));
  const still = livePlans.filter(({ plan }) => !withReady.has(plan.address));
  return [
    ...idle.map((plan): NobodyActing => ({ plan, why: 'no-live-plan' })),
    ...still.map(({ plan, open }): NobodyActing => ({
      plan,
      why: open === 0 ? 'all-ended' : 'nothing-ready',
    })),
  ];
}

/** Every plan under what it stands under, from each vision down, in the order of the rows. */
function mapOf(rows: readonly MapRow[]): readonly MapNode[] {
  const under = (parent: string | undefined): readonly MapNode[] =>
    rows
      .filter((row) => row.parent === parent)
      .map(({ plan, state }) => ({ plan, state, under: under(plan.address) }));
  return under(undefined);
}

/** Join the rows of the answer queries over plans that break no rule. */
export function answersOf(rows: AnswerRows, origins: Origins): Result<Answers, AnswerError> {
  const read = readAll(rows, origins);
  if (!read.ok) {
    return read;
  }
  const { ready, notReady } = judge(read.value.candidates, read.value.blocked);
  return ok({
    requests: read.value.requests,
    inProgress: read.value.livePlans,
    ready,
    notReady,
    nobodyActing: nobodyActing(read.value, ready),
    unwrittenProofs: read.value.unwrittenProofs,
    map: mapOf(read.value.map),
  });
}
