/**
 * The ids that a file gives: its own, and those of the parts inside it.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { leaveOut } from './leave-out.js';
import type { FrontMatterMap, FrontMatterNode, PlanFault } from './types.js';

export interface PlanIds {
  readonly plan: string;
  /** The id of each map inside the front matter, however deep it stands. */
  readonly parts: readonly string[];
}

const ID = 'id';
/** Version 7, in lower case alone, because an address in upper case is another address. */
const UUID_V7 = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu;

/** Whether a text is meant for the id of a plan or of a part, whatever its version or its case. */
export function isPlanLink(text: string): boolean {
  return UUID.test(text);
}

const UUIDS = /[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/giu;

/** Every id that stands anywhere in a text, given there or linked to, also where nothing else of it can be read. */
export const idsStandingIn = (text: string): readonly string[] => text.match(UUIDS) ?? [];

/** Read the ids of a file, or every fault in them. */
export function readPlanIds(frontMatter: FrontMatterMap): Result<PlanIds, readonly PlanFault[]> {
  const own = frontMatter.fields.find((field) => field.key === ID);
  const plan = textOf(own?.value);
  const { parts, faults } = readPartIds(withoutPlanId(frontMatter));
  if (plan === undefined || !UUID_V7.test(plan)) {
    const at = own === undefined ? '' : `Line ${own.line}: `;
    return err([badId(`${at}A plan needs an id, a UUIDv7 in lower case.`), ...faults]);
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
  for (const { key, under, line, id } of partsIn(fields, [])) {
    if (id !== undefined && UUID_V7.test(id)) {
      parts.push(id);
    } else {
      const message = `Line ${line}: Each entry of ${key} needs an id, a UUIDv7 in lower case.`;
      faults.push({ ...badId(message), under });
    }
  }
  return { parts, faults };
}

interface Part {
  /** The field that the part stands under. */
  readonly key: string;
  /** That field with those that it stands in, the outermost first. */
  readonly under: readonly string[];
  readonly line: number;
  readonly id: string | undefined;
}

/** Every map inside a map. An empty one is left to the check on groups of fields. */
function partsIn({ fields }: FrontMatterMap, above: readonly string[]): readonly Part[] {
  return fields.flatMap(({ key, line, value }) =>
    mapsIn(value).flatMap((map) => {
      const under = [...above, key];
      const own = map.fields.find((field) => field.key === ID);
      const at = own?.line ?? map.fields[0]?.line ?? line;
      return [{ key, under, line: at, id: textOf(own?.value) }, ...partsIn(map, under)];
    }),
  );
}

function mapsIn(node: FrontMatterNode): readonly FrontMatterMap[] {
  if (node.kind === 'list') {
    return node.items.flatMap(mapsIn);
  }
  return node.kind === 'map' && node.fields.length > 0 ? [node] : [];
}

/** The front matter without each part that has no id, by which alone a part is known, and what they are. */
export function withoutNamelessParts(frontMatter: FrontMatterMap): {
  readonly frontMatter: FrontMatterMap;
  readonly faults: readonly PlanFault[];
} {
  const { faults } = readPartIds(withoutPlanId(frontMatter));
  return { frontMatter: leaveOut(frontMatter, { value: isNameless }), faults };
}

function isNameless(node: FrontMatterNode): boolean {
  if (node.kind !== 'map' || node.fields.length === 0) {
    return false;
  }
  const id = textOf(node.fields.find((field) => field.key === ID)?.value);
  return id === undefined || !UUID_V7.test(id);
}

/** Every id that a file gives, its own first. */
export function idsOf({ plan, parts }: PlanIds): readonly string[] {
  return [plan, ...parts];
}

function badId(message: string): PlanFault {
  return { name: 'bad-id', key: ID, message };
}

function textOf(node: FrontMatterNode | undefined): string | undefined {
  return node?.kind === 'scalar' && typeof node.value === 'string' ? node.value : undefined;
}
