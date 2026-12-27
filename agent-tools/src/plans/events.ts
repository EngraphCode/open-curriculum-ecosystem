/**
 * What has happened that people want to know of, most of it a reason to step back. It is no fault in a plan, so it is
 * told and refuses nothing.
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

/** A strategic plan with its appetite used up, an initiative that has ended, or one thing that is repaired again and again. */
type Happened =
  | { readonly event: 'appetite'; readonly count: number; readonly appetite: string }
  /** The word for the state that it ended in, and whether that is one of a plan that was dropped. */
  | { readonly event: 'ended'; readonly as: string; readonly isDropped: boolean }
  | {
      readonly event: 'repaired';
      readonly done: number;
      readonly underWay: number;
      /** The words of the criterion that is repaired, where the thing is one. */
      readonly criterion: string | undefined;
    };

export type EventRow = Happened & {
  /** The strategic plan, the initiative, or the thing in use. */
  readonly plan: PlanName;
};

function readEnded(row: Row): Happened | undefined {
  const as = textOf(row, 'as');
  const dropped = textOf(row, 'isDropped');
  return as !== undefined && (dropped === 'true' || dropped === 'false')
    ? { event: 'ended', as, isDropped: dropped === 'true' }
    : undefined;
}

function readRepaired(row: Row): Happened | undefined {
  const done = Number(textOf(row, 'done'));
  const underWay = Number(textOf(row, 'count')) - done;
  return Number.isNaN(underWay)
    ? undefined
    : { event: 'repaired', done, underWay, criterion: textOf(row, 'criterion') };
}

function readAppetite(row: Row): Happened | undefined {
  const count = Number(textOf(row, 'count'));
  const appetite = textOf(row, 'appetite');
  return Number.isNaN(count) || appetite === undefined
    ? undefined
    : { event: 'appetite', count, appetite };
}

function readHappened(row: Row): Happened | undefined {
  switch (textOf(row, 'event')) {
    case 'appetite':
      return readAppetite(row);
    case 'ended':
      return readEnded(row);
    case 'repaired':
      return readRepaired(row);
    default:
      return undefined;
  }
}

export function readEvent(row: Row, origins: Origins): Result<EventRow, AnswerError> {
  const plan = readName(row, origins, 'events.rq');
  const happened = readHappened(row);
  if (!plan.ok) {
    return plan;
  }
  return happened === undefined
    ? badRow('events.rq', 'no ?event that is one of its keys, with what belongs to it')
    : ok({ ...happened, plan: plan.value });
}

function repairedWords({
  done,
  underWay,
  criterion,
}: Extract<Happened, { event: 'repaired' }>): string {
  const what = criterion === undefined ? 'it' : `its criterion "${criterion}"`;
  if (underWay === 0) {
    return `${what} was repaired ${String(done)} times. Whoever repairs it next steps back, and looks for the cause`;
  }
  const repairs = done === 1 ? 'repair' : 'repairs';
  return `${what} has ${String(done)} ${repairs} done and ${String(underWay)} under way. What is under way goes on. Whoever runs it steps back now, and looks for the cause`;
}

function wordsOf(row: Happened): string {
  if (row.event === 'repaired') {
    return repairedWords(row);
  }
  if (row.event === 'ended') {
    const impact = row.isDropped ? 'has not come about' : 'has come about';
    return `it has ended as \`${row.as}\`, and its impact ${impact}. Its \`priority\` is free for another initiative`;
  }
  const plans = row.count === 1 ? 'delivery plan' : 'delivery plans';
  return `it has started ${String(row.count)} ${plans}, and its \`appetite\` is ${row.appetite}. Whoever runs it steps back, and what is in hand goes on`;
}

const eventLine = (row: EventRow): string => lineOf(row.plan, wordsOf(row));

/** Nothing is printed where nothing has happened. */
export const printEvents = (events: readonly EventRow[]): readonly string[] =>
  events.length === 0 ? [] : section('What has happened', events.map(eventLine));
