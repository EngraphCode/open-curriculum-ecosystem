/**
 * Which field of a plan is at fault, once its expansion shows that one is.
 *
 * Each value is expanded alone, so that a fault is laid on the field that holds
 * it, and every unknown key of a file is named in one run.
 *
 * @packageDocumentation
 */

import { expandPlan, type ExpandedPlan, type Loss, type PlanContext } from './expand.js';
import { leavesOf, lineOfKey, type FrontMatterLeaf } from './leaves.js';
import { isPlanLink } from './plan-ids.js';
import type { FrontMatterMap, PlanFault } from './types.js';
import { isWholeAddress } from './whole-address.js';

/** What is wrong with the expanded form of a value, if anything is. */
export type Judge = (plan: ExpandedPlan) => Pick<PlanFault, 'name' | 'message'> | undefined;

/** Try each value alone and give the faults, each message once. */
export async function findFaults(
  frontMatter: FrontMatterMap,
  context: PlanContext,
  judge: Judge,
): Promise<readonly PlanFault[]> {
  const faults = new Map<string, PlanFault>();
  for (const leaf of leavesOf(frontMatter)) {
    const fault = await faultOf(leaf, context, judge);
    if (fault !== undefined) {
      faults.set(fault.message, fault);
    }
  }
  return [...faults.values()];
}

/** Try one value alone, and say what is wrong with it. */
export async function faultOf(
  leaf: FrontMatterLeaf,
  context: PlanContext,
  judge: Judge,
): Promise<PlanFault | undefined> {
  const { key, line, single } = leaf;
  const said = single.kind === 'scalar' ? `${key} ${JSON.stringify(single.value)}` : key;
  const alone = await expandPlan(leaf.alone, context);
  if (alone.ok) {
    const fault = judge(alone.value);
    return fault && { ...fault, key, message: `Line ${line}: ${said} ${fault.message}.` };
  }
  const { unknownKey, message, losesAWord, cause } = alone.error;
  if (unknownKey !== undefined) {
    const at = lineOfKey(leaf.alone, unknownKey) ?? line;
    const text = `Line ${at}: ${unknownKey} is not a field here.`;
    return { name: 'unknown-key', key: unknownKey, message: text, cause };
  }
  const reason = losesAWord ? `${NO_ADDRESS}.` : `cannot be read: ${message}`;
  return { name: 'bad-value', key, message: `Line ${line}: ${said} ${reason}`, cause };
}

const NO_ADDRESS = 'is on no list, and can be no address';

const LOSSES: readonly (readonly [Loss, string])[] = [
  [
    'list',
    'is an empty list: write at least one entry, or leave the field out where the form does not ask for it',
  ],
  ['date', 'is not a real date, written as 2026-12-20 is'],
  ['time', 'is not a real date and time, written as 2026-12-20T13:21:47Z is'],
  ['fraction', 'has more than nine digits after the point: write nine at most'],
  ['zone', 'has no zone: write the zone, such as Z'],
  ['word', NO_ADDRESS],
];

/** Refuse a list that would vanish, a date that there is not, and text that can be no address. */
export const judgeValues: Judge = ({ addresses, losses }) => {
  const [, loss] = LOSSES.find(([name]) => losses.has(name)) ?? [];
  const message = loss ?? ([...addresses].every(isWholeAddress) ? undefined : NO_ADDRESS);
  return message === undefined ? undefined : { name: 'bad-value', message };
};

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
  return address.startsWith(base) && isPlanLink(address.slice(base.length));
}
