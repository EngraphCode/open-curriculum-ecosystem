/**
 * The work that ended before a case begins, for the cases that restore something of it.
 *
 * @packageDocumentation
 */

import type { PlanText } from '@oaknational/graph-ingest/front-matter';

import { withIds, type Change, type GroundFacts } from './case-form.js';
import { idsOf } from './case-text.js';
import { toPlanText } from './stamp-case.js';

interface BasePlans {
  readonly plans: ReadonlyMap<string, string>;
  readonly ended: ReadonlyMap<string, string>;
  readonly facts: GroundFacts;
}

/** Whether a case names a file, or an id, of the work that ended before it begins. */
function namesEnded({ ended, facts }: BasePlans, changes: readonly Change[]): boolean {
  const said = changes.map((change) => JSON.stringify(withIds(change, facts.ids))).join('\n');
  const own = [...ended].flatMap(([file, text]) => [file, ...idsOf(text)]);
  return own.some((name) => said.includes(name));
}

/** The plans that the changes of a case are made to: the base set, and the ended work where the case names it. */
export function basePlans(
  ground: BasePlans,
  changes: readonly Change[],
): ReadonlyMap<string, string> {
  return namesEnded(ground, changes) ? new Map([...ground.plans, ...ground.ended]) : ground.plans;
}

/** What main held before the changes of a case: the ended work, where the case has it. */
export const endedOnMain = (
  { plans, ended }: Pick<BasePlans, 'plans' | 'ended'>,
  base: ReadonlyMap<string, string>,
): readonly PlanText[] =>
  base === plans ? [] : [...ended].map(([file, text]) => toPlanText(file, text));
