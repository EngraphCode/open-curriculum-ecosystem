/**
 * The ids that a file gives: its own, and those of the parts inside it.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { leavesOf } from './leaves.js';
import type { FrontMatterMap, FrontMatterNode, PlanFault } from './types.js';

export interface PlanIds {
  readonly plan: string;
  /** Each as it is typed, `#` and a name. */
  readonly parts: readonly string[];
}

const ID = 'id';
/** In lower case alone, because an address in upper case is another address. */
const PLAN_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/u;
const PART_ID = /^#[0-9A-Za-z-]+$/u;

/** Whether a text is the id of a plan, in either case, and perhaps of a part of it. */
export function isPlanLink(text: string): boolean {
  const [plan = ''] = text.split('#', 1);
  return PLAN_ID.test(plan.toLowerCase());
}

/** Read the ids of a file, or every fault in them. */
export function readPlanIds(frontMatter: FrontMatterMap): Result<PlanIds, readonly PlanFault[]> {
  const own = frontMatter.fields.find((field) => field.key === ID);
  const plan = textOf(own?.value);
  const { parts, faults } = readPartIds(withoutPlanId(frontMatter));
  if (plan === undefined || !PLAN_ID.test(plan)) {
    const at = own === undefined ? '' : `Line ${own.line}: `;
    return err([badId(`${at}A plan needs an id, a random UUID in lower case.`), ...faults]);
  }
  return faults.length === 0 ? ok({ plan, parts }) : err(faults);
}

/** The front matter without the plan's own id, which says nothing on its own. */
export function withoutPlanId({ kind, fields }: FrontMatterMap): FrontMatterMap {
  return { kind, fields: fields.filter((field) => field.key !== ID) };
}

function readPartIds(fields: FrontMatterMap): {
  readonly parts: readonly string[];
  readonly faults: readonly PlanFault[];
} {
  const parts: string[] = [];
  const faults: PlanFault[] = [];
  for (const { line, value } of leavesOf(fields).filter(({ key }) => key === ID)) {
    const id = textOf(value);
    if (id === undefined || !PART_ID.test(id)) {
      const form = 'The id of a part is "#" and letters, digits or hyphens, in quotes';
      faults.push(badId(`Line ${line}: ${form}.`));
    } else if (parts.includes(id)) {
      const message = `Line ${line}: The id ${id} is taken already in this file.`;
      faults.push({ name: 'duplicate-id', key: id, message });
    } else {
      parts.push(id);
    }
  }
  return { parts, faults };
}

/** The address of a plan and of each of its parts. */
export function addressesOf({ plan, parts }: PlanIds, base: string): readonly string[] {
  return [`${base}${plan}`, ...parts.map((part) => `${base}${plan}${part}`)];
}

function badId(message: string): PlanFault {
  return { name: 'bad-id', key: ID, message };
}

function textOf(node: FrontMatterNode | undefined): string | undefined {
  return node?.kind === 'scalar' && typeof node.value === 'string' ? node.value : undefined;
}
