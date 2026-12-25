/**
 * The live delivery plans in which nothing happens, and why each needs somebody.
 *
 * @packageDocumentation
 */

import type { LivePlan, PlanName, ServesRow, TakenRow } from './answer-rows.js';
import type { BlockedRow } from './blocked-rows.js';

/** What there is to say of a live delivery plan with nothing taken. */
export interface StillPlan {
  readonly plan: PlanName;
  readonly why: { readonly reason: 'ready-not-taken' | 'nothing-moving' | 'all-closed' };
}

/** What the answers know of the live delivery plans and of the work in them. */
interface PlansAndWaits {
  readonly livePlans: readonly LivePlan[];
  readonly serves: readonly ServesRow[];
  readonly taken: readonly TakenRow[];
  /** What blocks the work plans that could be taken up. */
  readonly blocked: readonly BlockedRow[];
  /** The addresses of the work plans that are ready. */
  readonly ready: ReadonlySet<string>;
}

/** The live delivery plan that each work plan serves, for those that serve one. A repair serves none. */
function homesOf({ livePlans, serves }: PlansAndWaits): ReadonlyMap<string, string> {
  const live = new Set(livePlans.map(({ address }) => address));
  const homes = new Map<string, string>();
  for (const { address, parent } of serves) {
    if (parent !== undefined && live.has(parent)) {
      homes.set(address, parent);
    }
  }
  return homes;
}

/**
 * The work plans that are ready, taken, or wait with good reason, and the live
 * delivery plans that can move, which are those that hold one of these.
 *
 * Work waits with good reason where all that holds it up can end: a pull request
 * and a conflict always, and an edge to a plan where that plan is among these.
 * What it lacks, or an edge to what was stopped, does not end by itself.
 *
 * It begins from what is ready or taken, and adds until nothing is added. So
 * plans that wait only on each other are never among them.
 *
 * A repair is in no delivery plan, and is among these all the same, so a plan
 * that waits only for one waits with good reason.
 */
function movingOf(
  { taken, blocked, ready }: PlansAndWaits,
  homes: ReadonlyMap<string, string>,
): ReadonlySet<string> {
  const moving = new Set<string>();
  const add = (plan: string): void => {
    moving.add(plan);
    const home = homes.get(plan);
    if (home !== undefined) {
      moving.add(home);
    }
  };
  /** An edge to its own delivery plan cannot end, since that one is done after its work. */
  const canEnd = ({ plan, other, blocker }: BlockedRow): boolean =>
    blocker.reason === 'pull-request' ||
    blocker.reason === 'conflict' ||
    (blocker.reason === 'ordering' &&
      other !== undefined &&
      other !== homes.get(plan) &&
      moving.has(other));
  const waiting = [...new Set(blocked.map(({ plan }) => plan))];
  [...ready, ...taken.map(({ address }) => address)].forEach(add);
  let before: number;
  do {
    before = moving.size;
    waiting.filter((plan) => blocked.every((row) => row.plan !== plan || canEnd(row))).forEach(add);
  } while (moving.size > before);
  return moving;
}

/** The live delivery plans in which nothing happens, each with why. */
export function stillPlans(input: PlansAndWaits): readonly StillPlan[] {
  const homes = homesOf(input);
  const moving = movingOf(input, homes);
  const countIn = (home: string, plans: ReadonlySet<string>): number =>
    [...plans].filter((plan) => homes.get(plan) === home).length;
  const reasonOf = ({
    address,
    open,
    closed,
  }: LivePlan): StillPlan['why']['reason'] | undefined => {
    if (countIn(address, input.ready) > 0) {
      return 'ready-not-taken';
    }
    if (open > countIn(address, moving)) {
      return 'nothing-moving';
    }
    return open === 0 && closed > 0 ? 'all-closed' : undefined;
  };
  return input.livePlans
    .filter(({ taken }) => taken === 0)
    .flatMap((plan) => {
      const reason = reasonOf(plan);
      return reason === undefined ? [] : [{ plan: plan.name, why: { reason } }];
    });
}
