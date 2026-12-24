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

/** A plan and its name. */
export interface NamedPlan {
  readonly address: string;
  readonly name: PlanName;
}

/** A live delivery plan, with how many of its work plans are open, taken and closed: those that take its slot too. */
export interface LivePlan extends NamedPlan {
  /** Neither taken nor closed. */
  readonly open: number;
  /** Taken, and not closed. */
  readonly taken: number;
  readonly closed: number;
}

/** What is stated with nobody acting on it, as `acting.rq` gives it. */
export interface ActingRow {
  readonly name: PlanName;
  readonly why:
    { readonly reason: 'stale'; readonly detail: string } | { readonly reason: 'no-live-plan' };
}

/** A work plan that is taken and not closed, as `taken.rq` gives it. */
export interface TakenRow extends NamedPlan {
  /** Who holds it, in what role, and since when. */
  readonly detail: string;
  /** The live delivery plan that it is counted in, where there is one. */
  readonly under: string | undefined;
}

/** Where a plan can stand at the top of the map. */
const TOPS = ['initiative', 'restores'] as const;

/** A plan and what it serves. */
export interface ServesRow extends NamedPlan {
  /** None where it stands under what it serves, and nowhere else. */
  readonly top: (typeof TOPS)[number] | undefined;
  /** What it serves; none where it restores something in place of that. */
  readonly parent: string | undefined;
  /** The delivery plan whose slot it takes. */
  readonly slot: string | undefined;
  /** None too where the plan has something other than a number there. */
  readonly order: number | undefined;
}

/** What a row has in one column, where it has anything. */
export const textOf = (row: Row, column: string): string | undefined => row.get(column)?.value;

/** The error of a row that lacks what its query has to give. */
export function badRow(query: string, what: string): Result<never, AnswerError> {
  return err({
    name: 'bad-answer',
    message: `A row of ${query} has ${what}. Mend the query, and not the plans.`,
  });
}

/** An address as it is printed: one under the base without the base, and any other whole. */
export function shortAddress(address: string): string {
  return address.startsWith(PLAN_BASE) ? address.slice(PLAN_BASE.length) : address;
}

/** A plan by the file that gives it, or by its address where no file does. */
export function nameOf(address: string, title: string | undefined, origins: Origins): PlanName {
  const origin = origins.get(address);
  return { place: origin === undefined ? shortAddress(address) : fileOf(origin), title };
}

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

/** Read a row of `live-plans.rq`. */
export function readLivePlan(row: Row, origins: Origins): Result<LivePlan, AnswerError> {
  const named = readNamed(row, 'live-plans.rq', origins);
  if (!named.ok) {
    return named;
  }
  const open = Number(textOf(row, 'open'));
  const taken = Number(textOf(row, 'taken'));
  const closed = Number(textOf(row, 'closed'));
  return Number.isNaN(open + taken + closed)
    ? badRow('live-plans.rq', 'no count in ?open, in ?taken or in ?closed')
    : ok({ ...named.value, open, taken, closed });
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

/** Read a row of `taken.rq`. */
export function readTaken(row: Row, origins: Origins): Result<TakenRow, AnswerError> {
  const named = readNamed(row, 'taken.rq', origins);
  if (!named.ok) {
    return named;
  }
  const detail = textOf(row, 'detail');
  return detail === undefined
    ? badRow('taken.rq', 'no ?detail')
    : ok({ ...named.value, detail, under: textOf(row, 'under') });
}

/** Read a row of `serves.rq`. */
export function readServes(row: Row, origins: Origins): Result<ServesRow, AnswerError> {
  const named = readNamed(row, 'serves.rq', origins);
  if (!named.ok) {
    return named;
  }
  const given = textOf(row, 'top');
  const top = TOPS.find((known) => known === given);
  if (top !== given) {
    return badRow('serves.rq', `the ?top "${given ?? ''}", which is none of its keys`);
  }
  const order = Number(textOf(row, 'order'));
  return ok({
    ...named.value,
    top,
    parent: textOf(row, 'parent'),
    slot: textOf(row, 'slot'),
    order: Number.isNaN(order) ? undefined : order,
  });
}
