/**
 * What serves what, as a tree of plans.
 *
 * @packageDocumentation
 */

import type { NamedPlan, PlanName, ServesRow } from './answer-rows.js';
import { inOrder } from './in-order.js';

/** A plan, with the plans that serve it. */
export interface MapNode {
  readonly plan: PlanName;
  readonly under: readonly MapNode[];
}

/** Every plan but the visions, which nothing links to. */
export interface PlanMap {
  readonly initiatives: readonly MapNode[];
  /** What restores something, and so serves no plan. */
  readonly restoring: readonly MapNode[];
}

/** A plan once, whatever number of rows it has. */
interface MappedPlan extends NamedPlan {
  readonly type: string;
  readonly order: number | undefined;
  /** What it serves. A sound plan has one at most. */
  readonly parents: ReadonlySet<string>;
}

const isInitiative = ({ type }: MappedPlan): boolean => type === 'Initiative';

/** By number, with none first, and then by place. */
function byOrder(a: MappedPlan, b: MappedPlan): number {
  const first = a.order ?? Number.NEGATIVE_INFINITY;
  const second = b.order ?? Number.NEGATIVE_INFINITY;
  return first === second ? inOrder(a.name.place, b.name.place) : first - second;
}

/** The plans to print, each once, in the order in which those under one parent are printed. */
function plansOf(rows: readonly ServesRow[]): readonly MappedPlan[] {
  const plans = new Map<string, MappedPlan>();
  for (const { address, name, type, order, parent } of rows) {
    const known = plans.get(address) ?? { address, name, type, order, parents: new Set() };
    const parents = new Set([...known.parents, ...(parent === undefined ? [] : [parent])]);
    plans.set(address, { ...known, parents });
  }
  return [...plans.values()].filter(({ type }) => type !== 'Vision').toSorted(byOrder);
}

/**
 * The map of the plans that `serves.rq` gives.
 *
 * A plan that serves something, from which no line leads up to an initiative or
 * to what restores, is left out. A plan on that line breaks a rule, so the
 * errors name it.
 */
export function mapOf(rows: readonly ServesRow[]): PlanMap {
  const plans = plansOf(rows);
  const toNode = ({ address, name }: MappedPlan, above: ReadonlySet<string>): MapNode => {
    const line = new Set([...above, address]);
    return {
      plan: name,
      under: plans
        .filter((plan) => plan.parents.has(address) && !line.has(plan.address))
        .map((plan) => toNode(plan, line)),
    };
  };
  const toRoot = (plan: MappedPlan): MapNode => toNode(plan, new Set());
  return {
    initiatives: plans.filter(isInitiative).map(toRoot),
    restoring: plans.filter((plan) => !isInitiative(plan) && plan.parents.size === 0).map(toRoot),
  };
}
