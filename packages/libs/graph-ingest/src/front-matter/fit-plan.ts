/**
 * A plan of another time, brought to what today's form can hold: each field that it cannot is left
 * out and named, and the rest is as it was.
 *
 * @packageDocumentation
 */

import { expandPlan, type PlanContext } from './expand.js';
import { faultOf, judgeValues } from './find-faults.js';
import { valuesForGroups } from './groups.js';
import { leaveOut } from './leave-out.js';
import { keysOf, leavesOf, type FrontMatterLeaf } from './leaves.js';
import type { ReadPlan } from './load-plan.js';
import { withoutPlanId } from './plan-ids.js';
import type { FrontMatterMap, FrontMatterNode, PlanFault } from './types.js';

/** Leave out of a plan every value that the context cannot take. */
export async function fitPlan(plan: ReadPlan, context: PlanContext): Promise<ReadPlan> {
  const { frontMatter } = plan;
  if (await isWhole(frontMatter, context)) {
    return plan;
  }
  const out = new Set<FrontMatterNode>();
  const faults = new Map<string, PlanFault>();
  for (const leaf of leavesOf(withoutPlanId(frontMatter))) {
    const [forGroup] = valuesForGroups(leaf.alone, context.context);
    const fault = forGroup ?? (await faultOf(leaf, context, judgeValues));
    if (fault !== undefined) {
      out.add(leaf.single);
      faults.set(fault.message, withKeysAbove(fault, leaf));
    }
  }
  return {
    ...plan,
    frontMatter: leaveOut(frontMatter, { value: (node) => out.has(node) }),
    leftOut: [...plan.leftOut, ...faults.values()],
  };
}

/** Say which fields the key of a fault stands in: it is a key on the path to the value that was tried. */
function withKeysAbove(fault: PlanFault, { alone }: FrontMatterLeaf): PlanFault {
  const keys = keysOf(alone);
  const at = keys.lastIndexOf(fault.key ?? '');
  return at > 0 ? { ...fault, under: keys.slice(0, at) } : fault;
}

async function isWhole(frontMatter: FrontMatterMap, context: PlanContext): Promise<boolean> {
  if (valuesForGroups(frontMatter, context.context).length > 0) {
    return false;
  }
  const expanded = await expandPlan(frontMatter, context);
  return expanded.ok && judgeValues(expanded.value) === undefined;
}
