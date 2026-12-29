/** Invented rows of the answer queries, and the files of the plans that they are about. */

import { literal, namedNode } from '@oaknational/graph-core/data-factory';
import type { Row } from '@oaknational/graph-validate';
import { typeSafeEntries } from '@oaknational/type-helpers';

import type { AnswerRows } from '../answers.js';

const BASE = 'https://terms.example.org/planning/';

/** The address of a plan, by the short name that stands in the place of its UUID. */
export const at = (plan: string): string => `${BASE}${plan}`;

/** A row. A value that starts as an address does is one, and any other is a text. */
export function rowOf(columns: Readonly<Record<string, string>>): Row {
  return new Map(
    typeSafeEntries(columns).map(([column, value]) => [
      column,
      value.startsWith('https://') ? namedNode(value) : literal(value),
    ]),
  );
}

/** The file of each plan: `alpha/<plan>.md`. */
export const originsOf = (
  ...plans: readonly string[]
): ReadonlyMap<string, { repository: string; path: string }> =>
  new Map(plans.map((plan) => [at(plan), { repository: 'alpha', path: `${plan}.md` }]));

/** A row of `candidates.rq`, of `idle.rq` or of `map.rq`. */
export function planRow(plan: string, columns: Readonly<Record<string, string>> = {}): Row {
  return rowOf({ plan: at(plan), title: `The ${plan}`, ...columns });
}

/** Rows of every query, none but those given. */
export function rowsOf(rows: Partial<AnswerRows>): AnswerRows {
  return {
    requests: [],
    requestsNotLookedUp: [],
    candidates: [],
    blocked: [],
    livePlans: [],
    idle: [],
    yielded: [],
    unwrittenProofs: [],
    withoutAgreement: [],
    map: [],
    ...rows,
  };
}
