/**
 * What the Lead was last told of what stands still, so that the same excess does not wake it each time.
 *
 * @packageDocumentation
 */

import { type StandingKind, type ToldTally } from './schedule.js';
import type { Tally } from './standing.js';

/** The kinds that hold more than one thing for each Coordinator, over all repositories together. */
export function kindsOverLimit(
  tallies: readonly Tally[],
  coordinators: number,
): ReadonlySet<StandingKind> {
  const totals = new Map<StandingKind, number>();
  for (const { kind, items } of tallies) {
    totals.set(kind, (totals.get(kind) ?? 0) + items.length);
  }
  return new Set([...totals].flatMap(([kind, total]) => (total > coordinators ? [kind] : [])));
}

/**
 * Whether a count says something that the Lead has not been told: a new name in a kind over the limit,
 * or something that could be counted when the Lead was last told, and now could not.
 */
export function hasNews(
  tallies: readonly Tally[],
  before: readonly ToldTally[],
  coordinators: number,
): boolean {
  const over = kindsOverLimit(tallies, coordinators);
  return tallies.some((tally) => {
    const earlier = earlierOf(tally, before);
    const known = new Set(earlier?.names);
    return (
      (over.has(tally.kind) && tally.items.some(({ name }) => !known.has(name))) ||
      (tally.notCounted.length > 0 && earlier?.whole !== false)
    );
  });
}

/** What the Lead knows once a count went out. What was not counted whole keeps its earlier names. */
export function toldAfter(
  tallies: readonly Tally[],
  before: readonly ToldTally[],
): readonly ToldTally[] {
  return tallies.map((tally) => {
    const names = tally.items.map(({ name }) => name);
    const whole = tally.notCounted.length === 0;
    const kept = whole ? [] : (earlierOf(tally, before)?.names ?? []);
    return {
      repository: tally.repository,
      kind: tally.kind,
      names: [...new Set([...kept, ...names])],
      whole,
    };
  });
}

/** What the Lead was told before of the same kind in the same repository. */
function earlierOf(
  { repository, kind }: Tally,
  before: readonly ToldTally[],
): ToldTally | undefined {
  return before.find((told) => told.repository === repository && told.kind === kind);
}
