/**
 * The rows of the answer queries, read into what they say.
 *
 * A row that lacks what its query has to give is an error, since the answer would
 * otherwise leave out a plan in silence.
 *
 * @packageDocumentation
 */

import type { PlanOrigin } from '@oaknational/graph-ingest/front-matter';
import type { Row } from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';

import { fileOf } from './places.js';

/** The file of every plan and of every part of one, by its address. */
export type Origins = ReadonlyMap<string, PlanOrigin>;

/** A plan as an answer names it. */
export interface PlanName {
  readonly address: string;
  /** `<repository>/<path>`. */
  readonly place: string;
  readonly title: string;
}

/** A row of an answer query does not have what the query has to give. */
export interface AnswerError {
  readonly name: 'bad-answer';
  readonly message: string;
}

/** How a work plan cannot run beside another. */
const REASONS = ['waits', 'conflicts'] as const;

export interface BlockedRow {
  readonly plan: PlanName;
  readonly reason: (typeof REASONS)[number];
  readonly other: PlanName;
}

/** A live delivery plan, with the number of its work plans in each state. */
export interface LivePlan {
  readonly plan: PlanName;
  readonly open: number;
  readonly done: number;
  readonly stopped: number;
}

/** A plan with a proof that a program gives, where no file is named yet, or nobody who has still to work writes it. */
export interface UnwrittenProof {
  readonly plan: PlanName;
  /** `<repository>/<path>`, as the plan has it, or nothing where the proof names no file yet. */
  readonly file: string | undefined;
  /** The word for how the criterion is proved, such as `test`. */
  readonly kind: string;
  /** What the criterion says. */
  readonly criterion: string;
}

/** Upkeep that goes ahead or has ended with no agreement of its own. */
export interface WithoutAgreement {
  readonly plan: PlanName;
  /** The word for the kind of the work, such as `bug fix`. */
  readonly kind: string;
  readonly state: string;
  /** The thing in use that it restores, or the strategic plan that holds the criterion. */
  readonly thing: PlanName;
  /** Whether it goes ahead under the agreement to that strategic plan. */
  readonly isCovered: boolean;
}

/** A request of a register, as far as it is counted. */
export interface RequestRow {
  readonly repository: string;
  /** The word for its standing, such as `open`. */
  readonly standing: string;
  /** Whether a plan that was not dropped, or a decision record, names it. */
  readonly isNamed: boolean;
}

/** A request that a plan names, where no register was read. */
export interface UnknownRequest {
  readonly plan: PlanName;
  readonly id: string;
}

/** A delivery plan that has yielded its live place. */
export interface YieldedPlan {
  readonly plan: PlanName;
  /** Whether one repository was read alone, so that the rules on yielding were not asked. */
  readonly isReadAlone: boolean;
}

export interface MapRow {
  readonly plan: PlanName;
  /** What it stands under. A vision stands under nothing. */
  readonly parent: string | undefined;
  readonly state: string | undefined;
}

/** What a row has in one column, where it has anything. */
export const textOf = (row: Row, column: string): string | undefined => row.get(column)?.value;

export function badRow(query: string, what: string): Result<never, AnswerError> {
  return err({
    name: 'bad-answer',
    message: `A row of ${query} has ${what}. Mend the query, and not the plans.`,
  });
}

/** Read every row, or say what is wrong with the first that cannot be read. */
export function readRows<T>(
  rows: readonly Row[],
  origins: Origins,
  read: (row: Row, origins: Origins) => Result<T, AnswerError>,
): Result<readonly T[], AnswerError> {
  const values: T[] = [];
  for (const row of rows) {
    const value = read(row, origins);
    if (!value.ok) {
      return value;
    }
    values.push(value.value);
  }
  return ok(values);
}

/** Read a plan and its title from two columns. */
export function readName(
  row: Row,
  origins: Origins,
  query: string,
  [plan, title]: readonly [string, string] = ['plan', 'title'],
): Result<PlanName, AnswerError> {
  const address = textOf(row, plan);
  const origin = address === undefined ? undefined : origins.get(address);
  const words = textOf(row, title);
  return address === undefined || origin === undefined || words === undefined
    ? badRow(query, `no plan of this run in ?${plan}, or no ?${title}`)
    : ok({ address, place: fileOf(origin), title: words });
}

export function readBlocked(row: Row, origins: Origins): Result<BlockedRow, AnswerError> {
  const plan = readName(row, origins, 'blocked.rq');
  const other = readName(row, origins, 'blocked.rq', ['other', 'otherTitle']);
  const reason = REASONS.find((known) => known === textOf(row, 'reason'));
  if (!plan.ok) {
    return plan;
  }
  if (!other.ok) {
    return other;
  }
  return reason === undefined
    ? badRow('blocked.rq', 'no ?reason that is one of its keys')
    : ok({ plan: plan.value, other: other.value, reason });
}

export function readLivePlan(row: Row, origins: Origins): Result<LivePlan, AnswerError> {
  const plan = readName(row, origins, 'live-plans.rq');
  if (!plan.ok) {
    return plan;
  }
  const [open = Number.NaN, done = Number.NaN, stopped = Number.NaN] = [
    'open',
    'done',
    'stopped',
  ].map((column) => Number(textOf(row, column)));
  return Number.isNaN(open + done + stopped)
    ? badRow('live-plans.rq', 'no count in ?open, in ?done or in ?stopped')
    : ok({ plan: plan.value, open, done, stopped });
}

export function readUnwrittenProof(
  row: Row,
  origins: Origins,
): Result<UnwrittenProof, AnswerError> {
  const plan = readName(row, origins, 'unwritten-proofs.rq');
  const kind = textOf(row, 'kind');
  const criterion = textOf(row, 'criterion');
  if (!plan.ok) {
    return plan;
  }
  return kind === undefined || criterion === undefined
    ? badRow('unwritten-proofs.rq', 'no ?kind or no ?criterion')
    : ok({ plan: plan.value, file: textOf(row, 'file'), kind, criterion });
}

export function readWithoutAgreement(
  row: Row,
  origins: Origins,
): Result<WithoutAgreement, AnswerError> {
  const plan = readName(row, origins, 'without-an-agreement.rq');
  const thing = readName(row, origins, 'without-an-agreement.rq', ['thing', 'thingTitle']);
  const kind = textOf(row, 'kind');
  const state = textOf(row, 'state');
  const covered = textOf(row, 'covered');
  if (!plan.ok) {
    return plan;
  }
  if (!thing.ok) {
    return thing;
  }
  return kind === undefined || state === undefined || covered === undefined
    ? badRow('without-an-agreement.rq', 'no ?kind, no ?state or no ?covered')
    : ok({ plan: plan.value, kind, state, thing: thing.value, isCovered: covered === 'true' });
}

export function readRequest(row: Row): Result<RequestRow, AnswerError> {
  const repository = textOf(row, 'repository');
  const standing = textOf(row, 'standing');
  const isNamed = textOf(row, 'isNamed');
  return repository === undefined || standing === undefined || isNamed === undefined
    ? badRow('requests.rq', 'no ?repository, no ?standing or no ?isNamed')
    : ok({ repository, standing, isNamed: isNamed === 'true' });
}

export function readUnknownRequest(
  row: Row,
  origins: Origins,
): Result<UnknownRequest, AnswerError> {
  const plan = readName(row, origins, 'requests-not-looked-up.rq');
  const id = textOf(row, 'id');
  if (!plan.ok) {
    return plan;
  }
  return id === undefined
    ? badRow('requests-not-looked-up.rq', 'no ?id')
    : ok({ plan: plan.value, id });
}

export function readYielded(row: Row, origins: Origins): Result<YieldedPlan, AnswerError> {
  const plan = readName(row, origins, 'yielded.rq');
  const alone = textOf(row, 'alone');
  if (!plan.ok) {
    return plan;
  }
  return alone === 'true' || alone === 'false'
    ? ok({ plan: plan.value, isReadAlone: alone === 'true' })
    : badRow('yielded.rq', 'no ?alone that is `true` or `false`');
}

export function readMapRow(row: Row, origins: Origins): Result<MapRow, AnswerError> {
  const plan = readName(row, origins, 'map.rq');
  return plan.ok
    ? ok({ plan: plan.value, parent: textOf(row, 'parent'), state: textOf(row, 'state') })
    : plan;
}
