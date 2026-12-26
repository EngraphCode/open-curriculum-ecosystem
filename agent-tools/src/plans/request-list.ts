/**
 * Every request of the registers in its own words: first the open ones that no plan takes, then those that a plan
 * takes, and last those that are settled or hold for all work.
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
import { LIST_UNDER_ERRORS, planText, type ListContext } from './plan-line.js';
import { onOneLine, section } from './print.js';

/** A plan that takes a request. A vision and a decision record have no state. */
interface Taker {
  readonly plan: PlanName;
  readonly state: string | undefined;
}

/** One wording of a request, beside one of the plans that take it, where any does. */
export interface RequestLine {
  readonly id: string;
  /** The word for its standing, such as `open`. */
  readonly standing: string;
  /** The time of the words, or the day alone. */
  readonly at: string;
  readonly words: string;
  readonly taker: Taker | undefined;
}

const QUERY = 'request-list.rq';
const OPEN = 'open';
const EVERY = 'Every request';

function readTaker(row: Row, origins: Origins): Result<Taker | undefined, AnswerError> {
  if (textOf(row, 'plan') === undefined) {
    return ok(undefined);
  }
  const plan = readName(row, origins, QUERY);
  return plan.ok ? ok({ plan: plan.value, state: textOf(row, 'state') }) : plan;
}

export function readRequestLine(row: Row, origins: Origins): Result<RequestLine, AnswerError> {
  const [id, standing, at, words] = ['id', 'standing', 'at', 'words'].map((column) =>
    textOf(row, column),
  );
  const taker = readTaker(row, origins);
  if (!taker.ok) {
    return taker;
  }
  return id === undefined || standing === undefined || at === undefined || words === undefined
    ? badRow(QUERY, 'no ?id, no ?standing, no ?at or no ?words')
    : ok({ id, standing, at, words, taker: taker.value });
}

/** A request, with all its rows together. */
interface ListedRequest {
  readonly id: string;
  readonly standing: string;
  readonly isTaken: boolean;
  /** Its lines, the first wording first. */
  readonly lines: readonly string[];
}

/** The words, with each break and each run of spaces as one space, so that they are read as they were said. */
const saidAt = ({ at, words }: RequestLine): string =>
  `${at}: "${words.trim().replaceAll(/\s+/gu, ' ')}"`;

function takerLine({ plan, state }: Taker): string {
  const where = state === undefined ? '' : `: ${state}`;
  return `taken by ${planText(plan)}${where}`;
}

function listed(id: string, rows: readonly RequestLine[]): ListedRequest {
  const standing = rows[0]?.standing ?? '';
  const takers = new Set(
    rows.flatMap(({ taker }) => (taker === undefined ? [] : takerLine(taker))),
  );
  const [first, ...later] = new Set(rows.map(saidAt));
  const under = [...later, ...takers, ...(standing === OPEN ? [] : [standing])];
  return {
    id,
    standing,
    isTaken: takers.size > 0,
    lines: [`- ${String(first)} (${id})`, ...under.map((line) => `  - ${line}`)].map(onOneLine),
  };
}

/** One part of the list, under a heading with its count. */
const part = (title: string, requests: readonly ListedRequest[]): readonly string[] => [
  '',
  ...section(
    title,
    requests.flatMap(({ lines }) => lines),
    String(requests.length),
  ),
];

/** The rows of each request together, in the order in which each request comes first. */
function byRequest(rows: readonly RequestLine[]): ReadonlyMap<string, readonly RequestLine[]> {
  const requests = new Map<string, RequestLine[]>();
  for (const row of rows) {
    const own = requests.get(row.id);
    if (own === undefined) {
      requests.set(row.id, [row]);
    } else {
      own.push(row);
    }
  }
  return requests;
}

/** Print every request once, in the order in which each was first asked. */
export function printRequestList(
  rows: readonly RequestLine[],
  { isUnderErrors }: ListContext,
): readonly string[] {
  const requests = [...byRequest(rows)].map(([id, own]) => listed(id, own));
  if (requests.length === 0) {
    return section(EVERY, []);
  }
  const open = requests.filter(({ standing }) => standing === OPEN);
  return [
    `${EVERY} (${String(requests.length)})`,
    ...(isUnderErrors ? [LIST_UNDER_ERRORS] : []),
    ...part(
      'Open, and no plan takes it',
      open.filter(({ isTaken }) => !isTaken),
    ),
    ...part(
      'Open, and a plan takes it',
      open.filter(({ isTaken }) => isTaken),
    ),
    ...part(
      'Settled, or holds for all work',
      requests.filter(({ standing }) => standing !== OPEN),
    ),
  ];
}
