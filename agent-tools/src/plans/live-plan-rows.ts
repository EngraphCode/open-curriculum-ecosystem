/**
 * The rows of `live-plans.rq`: each live delivery plan, and the extra place where it has that.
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

/** The extra place, which upkeep has for a time. */
export interface ExtraPlace {
  /** Why no other live work can make room, as the plan says it. */
  readonly because: string;
  /** What ends it, as the plan says it. */
  readonly until: string;
  /** Whether one repository was read alone, so that the rule on a free place was not asked. */
  readonly isReadAlone: boolean;
  /** How many of the ordinary places are taken in what was read. */
  readonly taken: number;
  /** How many ordinary places there are. */
  readonly places: number;
}

/** A live delivery plan, with the number of its work plans in each state. */
export interface LivePlan {
  readonly plan: PlanName;
  readonly open: number;
  readonly done: number;
  readonly stopped: number;
  /** The extra place, where the plan has it. */
  readonly extraPlace: ExtraPlace | undefined;
}

/** The number in a column, or `NaN` where the row has none there. */
const countIn = (row: Row, column: string): number => Number(textOf(row, column) ?? Number.NaN);

/** The extra place of a row of `live-plans.rq`, or nothing where the plan has an ordinary one. */
function readExtraPlace(row: Row): Result<ExtraPlace | undefined, AnswerError> {
  const because = textOf(row, 'because');
  const until = textOf(row, 'until');
  const alone = textOf(row, 'alone');
  const taken = countIn(row, 'taken');
  const places = countIn(row, 'places');
  if (because === undefined && until === undefined) {
    return ok(undefined);
  }
  return because === undefined ||
    until === undefined ||
    alone === undefined ||
    Number.isNaN(taken + places)
    ? badRow(
        'live-plans.rq',
        'an extra place with no ?because, no ?until, no ?alone, no ?taken or no ?places',
      )
    : ok({ because, until, isReadAlone: alone === 'true', taken, places });
}

/** Read a live delivery plan from a row of `live-plans.rq`, with the extra place where it has that, or say what the row lacks. */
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
  if (Number.isNaN(open + done + stopped)) {
    return badRow('live-plans.rq', 'no count in ?open, in ?done or in ?stopped');
  }
  const extraPlace = readExtraPlace(row);
  return extraPlace.ok
    ? ok({ plan: plan.value, open, done, stopped, extraPlace: extraPlace.value })
    : extraPlace;
}
