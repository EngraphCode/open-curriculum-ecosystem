/**
 * What the requests are, what is in progress, what waits for what and what conflicts with what, what is stated with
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
  readonly blocked: readonly Row[];
  readonly livePlans: readonly Row[];
  readonly idle: readonly Row[];
  readonly yielded: readonly Row[];
  readonly unwrittenProofs: readonly Row[];
  readonly withoutAgreement: readonly Row[];
  readonly map: readonly Row[];
}

/** A work plan, and each plan that it waits for or cannot run beside. */
export interface Blocked {
  readonly plan: PlanName;
  readonly blockers: readonly BlockedRow[];
}

/** A plan that is stated, and why nobody acts on it. */
export interface NobodyActing {
  readonly plan: PlanName;
  readonly why: 'all-ended' | 'no-live-plan';
}

/** A plan, with the plans that stand under it. */
export interface MapNode {
  readonly plan: PlanName;
  readonly state: string | undefined;
  readonly under: readonly MapNode[];
}

/** What is known also where a plan breaks a rule. */
export interface AnswersUnderErrors {
  readonly requests: readonly RequestRow[];
  readonly requestsNotLookedUp: readonly UnknownRequest[];
  /** Those of one thing stand together. */
  readonly withoutAgreement: readonly WithoutAgreement[];
}

export interface Answers extends AnswersUnderErrors {
  readonly inProgress: readonly LivePlan[];
  /** Of two that conflict both are here, since neither comes first. */
  readonly blocked: readonly Blocked[];
  readonly nobodyActing: readonly NobodyActing[];
  readonly yielded: readonly YieldedPlan[];
  readonly unwrittenProofs: readonly UnwrittenProof[];
  readonly map: readonly MapNode[];
}

/** The rows, read. */
interface ReadAnswers extends AnswersUnderErrors {
  readonly blocked: readonly BlockedRow[];
  readonly livePlans: readonly LivePlan[];
  readonly idle: readonly PlanName[];
  readonly yielded: readonly YieldedPlan[];
  readonly unwrittenProofs: readonly UnwrittenProof[];
  readonly map: readonly MapRow[];
}

/** Read the rows on what is known also where a plan breaks a rule. */
export function readUnderErrors(
  rows: Pick<AnswerRows, keyof AnswersUnderErrors>,
  origins: Origins,
): Result<AnswersUnderErrors, AnswerError> {
  const requests = readRows(rows.requests, origins, readRequest);
  if (!requests.ok) {
    return requests;
  }
  const unknown = readRows(rows.requestsNotLookedUp, origins, readUnknownRequest);
  if (!unknown.ok) {
    return unknown;
  }
  const upkeep = readRows(rows.withoutAgreement, origins, readWithoutAgreement);
  return upkeep.ok
    ? ok({
        requests: requests.value,
        requestsNotLookedUp: unknown.value,
        withoutAgreement: upkeep.value,
      })
    : upkeep;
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
  const known = readUnderErrors(rows, origins);
  if (!known.ok) {
    return known;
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
  const map = readRows(rows.map, origins, readMapRow);
  return map.ok
    ? ok({
        ...known.value,
        ...waiting.value,
        blocked: blocked.value,
        livePlans: livePlans.value,
        map: map.value,
      })
    : map;
}

/** Each plan once, in the order of the rows, with all that it waits for or conflicts with. */
function blockedOf(rows: readonly BlockedRow[]): readonly Blocked[] {
  const byPlan = new Map<string, Blocked>();
  for (const row of rows) {
    const { plan } = row;
    const before = byPlan.get(plan.address)?.blockers ?? [];
    byPlan.set(plan.address, { plan, blockers: [...before, row] });
  }
  return [...byPlan.values()];
}

/** The live delivery plans whose work has all ended, and the active strategic plans with no live one. */
const nobodyActing = ({ idle, livePlans }: ReadAnswers): readonly NobodyActing[] => [
  ...idle.map((plan): NobodyActing => ({ plan, why: 'no-live-plan' })),
  ...livePlans
    .filter(({ open }) => open === 0)
    .map(({ plan }): NobodyActing => ({ plan, why: 'all-ended' })),
];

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
  return ok({
    requests: read.value.requests,
    requestsNotLookedUp: read.value.requestsNotLookedUp,
    inProgress: read.value.livePlans,
    blocked: blockedOf(read.value.blocked),
    nobodyActing: nobodyActing(read.value),
    yielded: read.value.yielded,
    unwrittenProofs: read.value.unwrittenProofs,
    withoutAgreement: read.value.withoutAgreement,
    map: mapOf(read.value.map),
  });
}
