/**
 * The rows of the queries that say what blocks a work plan, read into what they say.
 *
 * @packageDocumentation
 */

import type { Row } from '@oaknational/graph-validate';
import { map, ok, type Result } from '@oaknational/result';

import {
  badRow,
  nameOf,
  shortAddress,
  textOf,
  type AnswerError,
  type Origins,
  type PlanName,
} from './answer-rows.js';

/** What a work plan can lack. */
const MISSING = ['no-criteria', 'no-estimate', 'no-who-gains', 'not-agreed'] as const;
/** What a work plan can wait for or conflict with. */
const EDGES = ['ordering', 'abandoned', 'pull-request', 'conflict'] as const;

/** Why a work plan is not ready. */
export type Blocker =
  | { readonly reason: (typeof MISSING)[number] }
  | {
      readonly reason: 'ordering' | 'abandoned' | 'conflict';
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
  readonly blocker: Blocker;
}

/** Whether an address is that of a plan of this run, and not of a part of one. */
const isPlanHere = (address: string, origins: Origins): boolean =>
  origins.has(address) && !address.includes('#');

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
  return map(readBlocker(row, origins), (blocker) => ({
    plan,
    other: textOf(row, 'other'),
    blocker,
  }));
}
