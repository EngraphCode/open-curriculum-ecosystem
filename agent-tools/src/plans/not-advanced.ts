/**
 * Each goal of a strategic plan under way that no delivery plan brings nearer. It may wait for one, so it is told
 * and refuses nothing.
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

export interface NotAdvanced {
  readonly plan: PlanName;
  /** What the criterion says. */
  readonly text: string;
}

export function readNotAdvanced(row: Row, origins: Origins): Result<NotAdvanced, AnswerError> {
  const plan = readName(row, origins, 'not-advanced.rq');
  const text = textOf(row, 'text');
  if (!plan.ok) {
    return plan;
  }
  return text === undefined
    ? badRow('not-advanced.rq', 'no ?text')
    : ok({ plan: plan.value, text });
}

/** Nothing is printed where each goal has a delivery plan. */
export const printNotAdvanced = (goals: readonly NotAdvanced[]): readonly string[] =>
  goals.length === 0
    ? []
    : section(
        'Goals that no delivery plan advances yet',
        goals.map(({ plan, text }) => lineOf(plan, `"${text}"`)),
      );
