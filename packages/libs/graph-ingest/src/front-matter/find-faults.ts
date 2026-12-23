/**
 * Which field of a plan is at fault, once its expansion shows that one is.
 *
 * Each value is expanded alone, so that a fault is laid on the field that holds
 * it, and every unknown key of a file is named in one run.
 *
 * @packageDocumentation
 */

import { expandPlan, type ExpandedPlan, type PlanContext } from './expand.js';
import { leavesOf, type FrontMatterLeaf } from './leaves.js';
import type { FrontMatterMap, PlanFault } from './types.js';

/** What is wrong with the expanded form of a value, if anything is. */
export type Judge = (plan: ExpandedPlan) => Pick<PlanFault, 'name' | 'message'> | undefined;

/** Try each value alone and give the faults, each once for its key and line. */
export async function findFaults(
  id: string,
  frontMatter: FrontMatterMap,
  context: PlanContext,
  judge: Judge,
): Promise<readonly PlanFault[]> {
  const faults = new Map<string, PlanFault>();
  for (const leaf of leavesOf(frontMatter)) {
    const fault = await faultOf(leaf, id, context, judge);
    if (fault !== undefined) {
      faults.set(fault.message, fault);
    }
  }
  return [...faults.values()];
}

async function faultOf(
  leaf: FrontMatterLeaf,
  id: string,
  context: PlanContext,
  judge: Judge,
): Promise<PlanFault | undefined> {
  const at = `Line ${leaf.line}: `;
  const alone = await expandPlan(id, leaf.alone, context);
  if (alone.ok) {
    const fault = judge(alone.value);
    return fault && { ...fault, key: leaf.key, message: `${at}${leaf.key} ${fault.message}.` };
  }
  const { unknownKey, message } = alone.error;
  return unknownKey === undefined
    ? { name: 'bad-value', key: leaf.key, message: `${at}${leaf.key} cannot be read: ${message}` }
    : { name: 'unknown-key', key: unknownKey, message: `${at}${unknownKey} is not a field here.` };
}

/** Refuse a list that would vanish, and text that can be no address. */
export const judgeValues: Judge = ({ addresses, losesAList }) => {
  if (losesAList) {
    return { name: 'bad-value', message: 'is an empty list: leave the field out' };
  }
  return [...addresses].every(isAddress)
    ? undefined
    : { name: 'bad-value', message: 'holds a word that is on no list and can be no address' };
};

const UNSAFE_IN_ADDRESS = /[\s\p{Cc}<>"{}|\\^`]/u;

function isAddress(text: string): boolean {
  return /^[a-z][a-z0-9+.-]*:/iu.test(text) && !UNSAFE_IN_ADDRESS.test(text);
}

const LINK_TO_PLAN = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}(?:#.*)?$/iu;

/**
 * Refuse an address of a plan, or of a part of one, that no file gives. Any
 * other address, such as that of a theme or a package, is left alone.
 */
export function judgeLinks(base: string, known: ReadonlySet<string>): Judge {
  return ({ addresses }) =>
    [...addresses].some((address) => !known.has(address) && isLinkToPlan(address, base))
      ? { name: 'links-nowhere', message: 'points to no plan, and no part of one, that was given' }
      : undefined;
}

function isLinkToPlan(address: string, base: string): boolean {
  return address.startsWith(base) && LINK_TO_PLAN.test(address.slice(base.length));
}
