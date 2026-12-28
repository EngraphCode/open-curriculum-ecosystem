/**
 * One plan and each plan above it, up to the vision, by the rows of `map.rq`, with what each says of why, who,
 * when, value and impact.
 *
 * @packageDocumentation
 */

import type { Row } from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';

import {
  badRow,
  readMapRow,
  readRows,
  textOf,
  type AnswerError,
  type MapRow,
  type Origins,
} from './answer-rows.js';
import type { CouldNotRunError } from './command-result.js';
import { planText } from './plan-line.js';
import { onOneLine } from './print.js';
import { printWayUp, type PlanSays, type SaidKey } from './print-way-up.js';

/** The rows of the two queries. */
export interface WayUpRows {
  readonly map: readonly Row[];
  readonly said: readonly Row[];
}

/** Find the one plan whose file ends so. */
function planAt(end: string, rows: readonly MapRow[]): Result<MapRow, CouldNotRunError> {
  const found = new Map(
    rows.filter(({ plan }) => plan.place.endsWith(end)).map((row) => [row.plan.address, row]),
  );
  const [first, ...others] = found.values();
  if (first === undefined) {
    return err({
      name: 'no-such-plan',
      message: `--up is given "${end}", and no plan that was read has a file whose path ends so. Give the end of the path, such as work-plans/a.md.`,
    });
  }
  return others.length === 0
    ? ok(first)
    : err({
        name: 'more-than-one-plan',
        message: `--up is given "${end}", and the paths of ${String(found.size)} plans end so: ${[...found.values()].map(({ plan }) => plan.place).join(', ')}. Give more of the path.`,
      });
}

/** A plan and all that it stands under, the nearest first. Each stands there once, so a ring of links ends. */
function wayFrom(first: MapRow, rows: readonly MapRow[]): readonly MapRow[] {
  const way = new Set([first.plan.address]);
  for (const address of way) {
    for (const { plan, parent } of rows) {
      if (plan.address === address && parent !== undefined) {
        way.add(parent);
      }
    }
  }
  return [...way].flatMap((address) => rows.find(({ plan }) => plan.address === address) ?? []);
}

/** What each plan says, by its address. */
function readSaid(
  rows: readonly Row[],
): Result<ReadonlyMap<string, ReadonlyMap<string, string>>, AnswerError> {
  const said = new Map<string, Map<string, string>>();
  for (const row of rows) {
    const [plan, what, text] = ['plan', 'what', 'text'].map((column) => textOf(row, column));
    if (plan === undefined || what === undefined || text === undefined) {
      return badRow('way-up.rq', 'no ?plan, no ?what or no ?text');
    }
    const own = said.get(plan) ?? new Map<string, string>();
    said.set(plan, own.set(what, text));
  }
  return ok(said);
}

/** The lines of the way up from the plan whose file ends so, or the one line that says why there is none. */
export function wayUpOf(
  end: string,
  { map, said }: WayUpRows,
  origins: Origins,
): Result<readonly string[], CouldNotRunError> {
  const rows = readRows(map, origins, readMapRow);
  if (!rows.ok) {
    return rows;
  }
  const first = planAt(end, rows.value);
  if (!first.ok) {
    return first;
  }
  const facts = readSaid(said);
  if (!facts.ok) {
    return facts;
  }
  const way = wayFrom(first.value, rows.value).map(({ plan, state }): PlanSays => ({
    plan,
    state,
    say: (what: SaidKey) => facts.value.get(plan.address)?.get(what),
  }));
  return ok(
    way.some(({ say }) => say('isVision') !== undefined)
      ? printWayUp(way)
      : [
          onOneLine(
            `No way up is printed: the links up from ${planText(first.value.plan)} end before a vision.`,
          ),
        ],
  );
}
