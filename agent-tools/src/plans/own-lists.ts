/**
 * The lists that need no other answer: each has a query of its own, is read row by row, and is printed.
 *
 * A new list is one entry here, with its query in the folder of the answer queries, its name in the form of
 * the prints, and a print in the cases.
 *
 * @packageDocumentation
 */

import type { Row } from '@oaknational/graph-validate';
import { ok, type Result } from '@oaknational/result';
import { typeSafeHasOwn, typeSafeKeys } from '@oaknational/type-helpers';

import { readRows, type AnswerError, type Origins } from './answer-rows.js';
import { printEvents, readEvent } from './events.js';
import { printGoalsInForce, readGoalInForce } from './goals/goals-in-force.js';
import { printNotAdvanced, readNotAdvanced } from './not-advanced.js';
import type { ListContext } from './plan-line.js';
import { printRequestList, readRequestLine } from './request-list.js';

interface OwnList {
  /** The name of the file of its query, with no ending. */
  readonly query: string;
  /** Whether it is printed also where a plan breaks a rule. */
  readonly isKnownUnderErrors: boolean;
  /** The option of the command without which it is not asked. A list with none is always printed. */
  readonly option?: 'requests';
  readonly linesOf: (
    rows: readonly Row[],
    origins: Origins,
    context: ListContext,
  ) => Result<readonly string[], AnswerError>;
}

/** Read each row, and print them all together. */
const linesBy =
  <T>(
    read: (row: Row, origins: Origins) => Result<T, AnswerError>,
    print: (rows: readonly T[], context: ListContext) => readonly string[],
  ): OwnList['linesOf'] =>
  (rows, origins, context) => {
    const values = readRows(rows, origins, read);
    return values.ok ? ok(print(values.value, context)) : values;
  };

/** Each list by the name of its section, in the order of the print. */
const OWN_LISTS = {
  requestList: {
    query: 'request-list',
    isKnownUnderErrors: true,
    option: 'requests',
    linesOf: linesBy(readRequestLine, printRequestList),
  },
  events: {
    query: 'events',
    isKnownUnderErrors: false,
    linesOf: linesBy(readEvent, printEvents),
  },
  notAdvanced: {
    query: 'not-advanced',
    isKnownUnderErrors: false,
    linesOf: linesBy(readNotAdvanced, printNotAdvanced),
  },
  goalsInForce: {
    query: 'goals-in-force',
    isKnownUnderErrors: false,
    linesOf: linesBy(readGoalInForce, printGoalsInForce),
  },
} as const satisfies Readonly<Record<string, OwnList>>;

export type ListName = keyof typeof OWN_LISTS;

export const LIST_NAMES: readonly ListName[] = typeSafeKeys(OWN_LISTS);

export const listOf = (name: ListName): OwnList => OWN_LISTS[name];

export const isListName = (name: string): name is ListName => typeSafeHasOwn(OWN_LISTS, name);

/** The lines of each list that was asked for. */
export type ListLines = ReadonlyMap<ListName, readonly string[]>;

/** The lines of these lists, from the rows of the query of each. */
export function linesOfLists(
  names: readonly ListName[],
  rowsOf: (query: string) => readonly Row[],
  origins: Origins,
  context: ListContext,
): Result<ListLines, AnswerError> {
  const lines = new Map<ListName, readonly string[]>();
  for (const name of names) {
    const { query, linesOf } = listOf(name);
    const printed = linesOf(rowsOf(query), origins, context);
    if (!printed.ok) {
      return printed;
    }
    lines.set(name, printed.value);
  }
  return ok(lines);
}
