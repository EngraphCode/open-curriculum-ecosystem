/**
 * What the requests are, what is in progress, which work is ready, what the rest waits for, what is stated with
 * nobody acting on it, which proofs nobody writes yet, what goes ahead with no agreement, and what serves what: the rows of the answer queries, joined.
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
  readUnknownRequest,
  readUnwrittenProof,
  readWithoutAgreement,
  readYielded,
  type AnswerError,
  type BlockedRow,
  type LivePlan,
  type MapRow,
  type Origins,
  type PlanName,
  type RequestRow,
  type UnknownRequest,
  type UnwrittenProof,
  type WithoutAgreement,
  type YieldedPlan,
} from './answer-rows.js';

/** The rows of the answer queries. */
export interface AnswerRows {
  readonly requests: readonly Row[];
  readonly requestsNotLookedUp: readonly Row[];
  readonly candidates: readonly Row[];
  readonly blocked: readonly Row[];
  readonly livePlans: readonly Row[];
  readonly idle: readonly Row[];
  readonly yielded: readonly Row[];
  readonly unwrittenProofs: readonly Row[];
  readonly withoutAgreement: readonly Row[];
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

/** What stands of the requests, which is known also where a plan breaks a rule. */
export interface RequestAnswers {
  readonly requests: readonly RequestRow[];
  readonly requestsNotLookedUp: readonly UnknownRequest[];
}

export interface Answers extends RequestAnswers {
  readonly inProgress: readonly LivePlan[];
  /** In the order in which the work is to be taken up. */
  readonly ready: readonly PlanName[];
  readonly notReady: readonly NotReady[];
  readonly nobodyActing: readonly NobodyActing[];
  readonly yielded: readonly YieldedPlan[];
  readonly unwrittenProofs: readonly UnwrittenProof[];
  /** Those of one thing stand together. */
  readonly withoutAgreement: readonly WithoutAgreement[];
  readonly map: readonly MapNode[];
}

/** The rows, read. */
interface ReadAnswers extends RequestAnswers {
  readonly candidates: readonly PlanName[];
  readonly blocked: readonly BlockedRow[];
  readonly livePlans: readonly LivePlan[];
  readonly idle: readonly PlanName[];
  readonly yielded: readonly YieldedPlan[];
  readonly unwrittenProofs: readonly UnwrittenProof[];
  readonly withoutAgreement: readonly WithoutAgreement[];
  readonly map: readonly MapRow[];
}

/** Read the rows on the requests. */
export function readRequestAnswers(
  { requests, requestsNotLookedUp }: Pick<AnswerRows, keyof RequestAnswers>,
  origins: Origins,
): Result<RequestAnswers, AnswerError> {
  const read = readRows(requests, origins, readRequest);
  if (!read.ok) {
    return read;
  }
  const unknown = readRows(requestsNotLookedUp, origins, readUnknownRequest);
  return unknown.ok ? ok({ requests: read.value, requestsNotLookedUp: unknown.value }) : unknown;
}

/** Read the rows on what waits for somebody: nobody acting, a place that was yielded, a proof that nobody writes. */
function readWaiting(
  rows: AnswerRows,
  origins: Origins,
): Result<Pick<ReadAnswers, 'idle' | 'yielded' | 'unwrittenProofs'>, AnswerError> {
  const idle = readRows(rows.idle, origins, (row) => readName(row, origins, 'idle.rq'));
  if (!idle.ok) {
    return idle;
  }
  const yielded = readRows(rows.yielded, origins, readYielded);
  if (!yielded.ok) {
    return yielded;
  }
  const proofs = readRows(rows.unwrittenProofs, origins, readUnwrittenProof);
  return proofs.ok
    ? ok({ idle: idle.value, yielded: yielded.value, unwrittenProofs: proofs.value })
    : proofs;
}

function readAll(rows: AnswerRows, origins: Origins): Result<ReadAnswers, AnswerError> {
  const requests = readRequestAnswers(rows, origins);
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
  const waiting = readWaiting(rows, origins);
  if (!waiting.ok) {
    return waiting;
  }
  const withoutAgreement = readRows(rows.withoutAgreement, origins, readWithoutAgreement);
  if (!withoutAgreement.ok) {
    return withoutAgreement;
  }
  const map = readRows(rows.map, origins, readMapRow);
  return map.ok
    ? ok({
        ...requests.value,
        ...waiting.value,
        candidates: candidates.value,
        blocked: blocked.value,
        livePlans: livePlans.value,
        withoutAgreement: withoutAgreement.value,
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
    requestsNotLookedUp: read.value.requestsNotLookedUp,
    inProgress: read.value.livePlans,
    ready,
    notReady,
    nobodyActing: nobodyActing(read.value, ready),
    yielded: read.value.yielded,
    unwrittenProofs: read.value.unwrittenProofs,
    withoutAgreement: read.value.withoutAgreement,
    map: mapOf(read.value.map),
  });
}
