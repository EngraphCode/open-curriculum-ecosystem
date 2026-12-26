/**
 * What has happened that is a reason to step back. It is no fault in a plan, so it is told and refuses nothing.
 *
 * @packageDocumentation
 */

import type { Row } from '@oaknational/graph-validate';
import { ok, type Result } from '@oaknational/result';

import {
  badRow,
  readName,
  textOf,
  type AnswerError,
  type Origins,
  type PlanName,
} from './answer-rows.js';
import { lineOf } from './plan-line.js';
import { section } from './print.js';

/** A strategic plan with its appetite used up, or one thing that was repaired again and again. */
type Happened =
  | { readonly event: 'appetite'; readonly appetite: string }
  /** The words of the criterion that was repaired, where the thing is one. */
  | { readonly event: 'repaired'; readonly criterion: string | undefined };

export type EventRow = Happened & {
  /** The strategic plan, or the thing in use. */
  readonly plan: PlanName;
  readonly count: number;
};

function readHappened(row: Row): Happened | undefined {
  const event = textOf(row, 'event');
  const appetite = textOf(row, 'appetite');
  if (event === 'repaired') {
    return { event, criterion: textOf(row, 'criterion') };
  }
  return event === 'appetite' && appetite !== undefined ? { event, appetite } : undefined;
}

export function readEvent(row: Row, origins: Origins): Result<EventRow, AnswerError> {
  const plan = readName(row, origins, 'events.rq');
  const happened = readHappened(row);
  const count = Number(textOf(row, 'count'));
  if (!plan.ok) {
    return plan;
  }
  return happened === undefined || Number.isNaN(count)
    ? badRow('events.rq', 'no ?event that is one of its keys with what belongs to it, or no ?count')
    : ok({ ...happened, plan: plan.value, count });
}

function eventLine(row: EventRow): string {
  if (row.event === 'appetite') {
    const plans = row.count === 1 ? 'delivery plan' : 'delivery plans';
    return lineOf(
      row.plan,
      `it has started ${String(row.count)} ${plans}, and its \`appetite\` is ${row.appetite}. Whoever runs it steps back, and what is in hand goes on`,
    );
  }
  const what = row.criterion === undefined ? 'it' : `its criterion "${row.criterion}"`;
  return lineOf(
    row.plan,
    `${what} was repaired ${String(row.count)} times. Whoever repairs it next steps back, and looks for the cause`,
  );
}

/** Nothing is printed where nothing has happened. */
export const printEvents = (events: readonly EventRow[]): readonly string[] =>
  events.length === 0 ? [] : section('What has happened', events.map(eventLine));
