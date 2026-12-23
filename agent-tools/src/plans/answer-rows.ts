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

import { lastPartOf } from './places.js';
import { PLAN_BASE } from './vocabulary.js';

/** The file of every plan and of every part of one, by its address. */
export type Origins = ReadonlyMap<string, PlanOrigin>;

/** A plan as an answer names it. */
export interface PlanName {
  /** `<repository>/<path>`, or the address of what is in no file. */
  readonly place: string;
  readonly title: string | undefined;
}

/** A row of an answer query does not have what the query has to give. */
export interface AnswerError {
  readonly name: 'bad-answer';
  readonly message: string;
}

/** What a work plan can lack. */
const MISSING = ['no-criteria', 'no-estimate', 'no-who-gains', 'not-agreed'] as const;
/** What a work plan can wait for or conflict with. */
const EDGES = ['ordering', 'pull-request', 'conflict'] as const;

/** Why a work plan is not ready. */
export type Blocker =
  | { readonly reason: (typeof MISSING)[number] }
  | {
      readonly reason: 'ordering' | 'conflict';
      readonly other: PlanName;
      readonly result: string | undefined;
    }
  | {
      readonly reason: 'pull-request';
      readonly address: string;
      readonly result: string | undefined;
    }
  | { readonly reason: 'no-plan-here'; readonly address: string };

/** One row of a query that says what blocks a work plan. */
export interface BlockedRow {
  readonly plan: string;
  /** The address of what it waits for or conflicts with. */
  readonly other: string | undefined;
  readonly elsewhere: boolean;
  readonly blocker: Blocker;
}

/** A plan and its name. */
export interface NamedPlan {
  readonly address: string;
  readonly name: PlanName;
}

/** A live delivery plan, with how many of its work plans are open, and taken: those that take its slot too. */
export interface LivePlan extends NamedPlan {
  /** Neither taken nor closed. */
  readonly open: number;
  readonly taken: number;
}

/** What is stated with nobody acting on it, as `acting.rq` gives it. */
export interface ActingRow {
  readonly name: PlanName;
  readonly why:
    { readonly reason: 'stale'; readonly detail: string } | { readonly reason: 'no-live-plan' };
}

/** A plan, its tier and what it serves. */
export interface ServesRow extends NamedPlan {
  /** The last part of the address of its class, such as `WorkPlan`. */
  readonly type: string;
  /** What it serves; none where it restores something in place of that. */
  readonly parent: string | undefined;
  /** The delivery plan whose slot it takes. */
  readonly slot: string | undefined;
  /** None too where the plan has something other than a number there. */
  readonly order: number | undefined;
}

const textOf = (row: Row, column: string): string | undefined => row.get(column)?.value;

function badRow(query: string, what: string): Result<never, AnswerError> {
  return err({
    name: 'bad-answer',
    message: `A row of ${query} has ${what}. Mend the query, and not the plans.`,
  });
}

/** An address as it is printed: one under the base without the base, and any other whole. */
function shortAddress(address: string): string {
  return address.startsWith(PLAN_BASE) ? address.slice(PLAN_BASE.length) : address;
}

function nameOf(address: string, title: string | undefined, origins: Origins): PlanName {
  const origin = origins.get(address);
  const place =
    origin === undefined ? shortAddress(address) : `${origin.repository}/${origin.path}`;
  return { place, title };
}

/** Whether an address is that of a plan of this run, and not of a part of one. */
const isPlanHere = (address: string, origins: Origins): boolean =>
  origins.has(address) && !address.includes('#');

/** Read every row, or say what is wrong with the first that cannot be read. */
export function readRows<T>(
  rows: readonly Row[],
  read: (row: Row) => Result<T, AnswerError>,
): Result<readonly T[], AnswerError> {
  const values: T[] = [];
  for (const row of rows) {
    const value = read(row);
    if (!value.ok) {
      return value;
    }
    values.push(value.value);
  }
  return ok(values);
}

/** Read the plan and the title that a row is about. */
export function readNamed(
  row: Row,
  query: string,
  origins: Origins,
): Result<NamedPlan, AnswerError> {
  const address = textOf(row, 'plan');
  return address === undefined
    ? badRow(query, 'no ?plan')
    : ok({ address, name: nameOf(address, textOf(row, 'title'), origins) });
}

function readBlocker(row: Row, origins: Origins): Result<Blocker, AnswerError> {
  const reason = textOf(row, 'reason');
  const missing = MISSING.find((known) => known === reason);
  if (missing !== undefined) {
    return ok({ reason: missing });
  }
  const edge = EDGES.find((known) => known === reason);
  return edge === undefined
    ? badRow('a blocked query', `the ?reason "${reason ?? ''}", which is none of its keys`)
    : readEdge(edge, row, origins);
}

function readEdge(
  reason: (typeof EDGES)[number],
  row: Row,
  origins: Origins,
): Result<Blocker, AnswerError> {
  const address = textOf(row, 'other');
  if (address === undefined) {
    return badRow('a blocked query', `the ?reason "${reason}" and no ?other`);
  }
  const result = textOf(row, 'result');
  if (reason === 'pull-request') {
    return ok({ reason, address: shortAddress(address), result });
  }
  return reason === 'ordering' && !isPlanHere(address, origins)
    ? ok({ reason: 'no-plan-here', address: shortAddress(address) })
    : ok({ reason, other: nameOf(address, textOf(row, 'otherTitle'), origins), result });
}

/** Read a row of a `blocked-*.rq`. */
export function readBlocked(row: Row, origins: Origins): Result<BlockedRow, AnswerError> {
  const plan = textOf(row, 'plan');
  if (plan === undefined) {
    return badRow('a blocked query', 'no ?plan');
  }
  const blocker = readBlocker(row, origins);
  return blocker.ok
    ? ok({
        plan,
        other: textOf(row, 'other'),
        elsewhere: textOf(row, 'elsewhere') === 'true',
        blocker: blocker.value,
      })
    : blocker;
}

/** Read a row of `live-plans.rq`. */
export function readLivePlan(row: Row, origins: Origins): Result<LivePlan, AnswerError> {
  const named = readNamed(row, 'live-plans.rq', origins);
  if (!named.ok) {
    return named;
  }
  const open = Number(textOf(row, 'open'));
  const taken = Number(textOf(row, 'taken'));
  return Number.isNaN(open + taken)
    ? badRow('live-plans.rq', 'no count in ?open or in ?taken')
    : ok({ ...named.value, open, taken });
}

/** Read a row of `acting.rq`. */
export function readActing(row: Row, origins: Origins): Result<ActingRow, AnswerError> {
  const named = readNamed(row, 'acting.rq', origins);
  if (!named.ok) {
    return named;
  }
  const { name } = named.value;
  const reason = textOf(row, 'reason');
  if (reason === 'no-live-plan') {
    return ok({ name, why: { reason } });
  }
  if (reason !== 'stale') {
    return badRow('acting.rq', `the ?reason "${reason ?? ''}", which is none of its keys`);
  }
  const detail = textOf(row, 'detail');
  return detail === undefined
    ? badRow('acting.rq', 'the ?reason "stale" and no ?detail')
    : ok({ name, why: { reason, detail } });
}

/** Read a row of `serves.rq`. */
export function readServes(row: Row, origins: Origins): Result<ServesRow, AnswerError> {
  const named = readNamed(row, 'serves.rq', origins);
  if (!named.ok) {
    return named;
  }
  const type = textOf(row, 'type');
  if (type === undefined) {
    return badRow('serves.rq', 'no ?type');
  }
  const order = Number(textOf(row, 'order'));
  return ok({
    ...named.value,
    type: lastPartOf(type),
    parent: textOf(row, 'parent'),
    slot: textOf(row, 'slot'),
    order: Number.isNaN(order) ? undefined : order,
  });
}
