/**
 * Every request of the registers in its own words: first the open ones that no plan names, then those that a plan
 * names, and last those that are settled or hold for all work.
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
import type { RegisterRead, Stretch } from './read-requests.js';

/** A plan that names a request, which does not say that it does all of it. A vision and a decision record have no state. */
interface Taker {
  readonly plan: PlanName;
  readonly state: string | undefined;
}

/** One wording of a request, beside one of the plans that name it, where any does. */
export interface RequestLine {
  readonly id: string;
  /** The word for its standing, such as `open`. */
  readonly standing: string;
  /** The time of the words, or the day alone. */
  readonly at: string;
  readonly words: string;
  /** The id of the request that took its place. */
  readonly later: string | undefined;
  readonly taker: Taker | undefined;
}

const QUERY = 'request-list.rq';
const OPEN = 'open';
const EVERY = 'Every request';
/** It does not say that nothing was asked, since nobody looked. */
const NO_REGISTER =
  'No register of requests was read: no `repositories.json` that was read names one in `register_of_requests`.';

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
    : ok({ id, standing, at, words, later: textOf(row, 'later'), taker: taker.value });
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
  return `named by ${planText(plan)}${where}`;
}

const standingLine = (standing: string, later: string | undefined): string =>
  later === undefined ? standing : `${standing}, since ${later} took its place`;

/** What a plan is told that names a request whose place another took. */
const replacedLine = (id: string, later: string): string =>
  `each plan here names ${id}. Read ${later}, which took its place, and name that one if the plan answers it`;

function listed(id: string, rows: readonly RequestLine[]): ListedRequest {
  const { standing = '', later: replacing } = rows[0] ?? {};
  const takers = new Set(
    rows.flatMap(({ taker }) => (taker === undefined ? [] : takerLine(taker))),
  );
  const [first, ...others] = new Set(rows.map(saidAt));
  const under = [
    ...others,
    ...(standing === OPEN ? [] : [standingLine(standing, replacing)]),
    ...takers,
    ...(replacing === undefined || takers.size === 0 ? [] : [replacedLine(id, replacing)]),
  ];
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

function stretchLine({ source, from, to }: Stretch): string {
  const end = to === undefined ? 'on' : `to ${to}`;
  return onOneLine(`- ${source}, from ${from} ${end}`);
}

/** What a register holds, and which messages may hold a request that is not in it. */
function registerLines({ repository, holds, notGoneThrough }: RegisterRead): readonly string[] {
  const held = `The register of ${repository} holds ${String(holds)}.`;
  if (notGoneThrough === undefined) {
    return [`${held} It does not say which messages have been gone through.`];
  }
  return notGoneThrough.length === 0
    ? [`${held} It names no messages that nobody has gone through.`]
    : [
        `${held} Nobody has gone through all of these messages, so a request in them may be missing:`,
        ...notGoneThrough.map(stretchLine),
      ];
}

const withoutLine = (repository: string): string =>
  onOneLine(
    `${repository} names no register of requests, so what was asked there is not in this list.`,
  );

/** Print every request once, in the order in which each was first asked. */
export function printRequestList(
  rows: readonly RequestLine[],
  { isUnderErrors, registers, withoutRegister }: ListContext,
): readonly string[] {
  const requests = [...byRequest(rows)].map(([id, own]) => listed(id, own));
  if (requests.length === 0 && registers.length === 0) {
    return [EVERY, NO_REGISTER];
  }
  const open = requests.filter(({ standing }) => standing === OPEN);
  return [
    `${EVERY} (${String(requests.length)})`,
    ...(isUnderErrors ? [LIST_UNDER_ERRORS] : []),
    ...registers.flatMap(registerLines),
    ...withoutRegister.map(withoutLine),
    ...part(
      'Open, and no plan names it. A plan may still do it without saying so',
      open.filter(({ isTaken }) => !isTaken),
    ),
    ...part(
      'Open, and a plan names it. The plan may do only a part of it, or leave it out: read its page',
      open.filter(({ isTaken }) => isTaken),
    ),
    ...part(
      'Settled, or holds for all work',
      requests.filter(({ standing }) => standing !== OPEN),
    ),
  ];
}
