/**
 * One plan that could be read, to its statements or its faults.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';

import { parseJsonLdCompatible } from '../jsonld-compatible/index.js';
import { expandPlan, type ExpandedPlan, type PlanContext } from './expand.js';
import { findFaults, judgeLinks, judgeValues, type Judge } from './find-faults.js';
import { valuesForGroups } from './groups.js';
import { idsOf, withoutPlanId, type PlanIds } from './plan-ids.js';
import type { PageForms } from './page-form.js';
import { addedByProgram } from './program-keys.js';
import type { PlanFileParts } from './read-front-matter.js';
import { typedValues } from './typed-values.js';
import type { PlanFault, PlanOrigin, TypedValue } from './types.js';

/** A file whose fields, page and ids could be read. */
export interface ReadPlan extends PlanFileParts {
  readonly origin: PlanOrigin;
  readonly pathInGraph?: string;
  readonly idBefore?: string;
  readonly isRecord: boolean;
  readonly ids: PlanIds;
  /** The fields that were an empty list, and may be one. The front matter here is without them. */
  readonly leftEmpty: readonly string[];
  /** What is not in today's form, in a file that is read as far as it goes. */
  readonly leftOut: readonly PlanFault[];
}

export interface LoadedPlan {
  readonly origin: PlanOrigin;
  readonly address: string;
  readonly forms: PageForms;
  readonly values: readonly TypedValue[];
  readonly quads: readonly Quad[];
  /** Everything in the plan that a rule could find a fault in. */
  readonly subjects: readonly string[];
  readonly leftOut: readonly PlanFault[];
}

/**
 * Turn one plan into statements.
 *
 * @param plan - the plan
 * @param plans - every plan that could be read, in which no id may be given twice
 * @param context - what to expand it with
 * @param known - every address that a link may point to, or nothing where that is not known
 */
export async function loadPlan(
  plan: ReadPlan,
  plans: readonly ReadPlan[],
  context: PlanContext,
  known: ReadonlySet<string> | undefined,
): Promise<Result<LoadedPlan, readonly PlanFault[]>> {
  const { frontMatter, origin } = plan;
  const links = known === undefined ? undefined : judgeLinks(context.base, known);
  const judge: Judge = (expanded) => judgeValues(expanded) ?? links?.(expanded);
  const early = [...duplicatesOf(plan, plans), ...valuesForGroups(frontMatter, context.context)];
  const whole = await expandWhole(plan, context, judge);
  if (!whole.ok) {
    const found = await findFaults(withoutPlanId(frontMatter), context, judge);
    return err([...early, ...(found.length > 0 ? found : [whole.error])]);
  }
  const parsed = await parseJsonLdCompatible(whole.value.document);
  if (!parsed.ok) {
    const { kind, ...rest } = parsed.error;
    return err([
      ...early,
      notAGraph({ ...rest, message: `Its statements cannot be read (${kind}).` }),
    ]);
  }
  if (early.length > 0) {
    return err(early);
  }
  const quads = [...parsed.value.dataset];
  const parts = plan.ids.parts.map((id) => context.base + id);
  return ok({
    origin,
    address: context.base + plan.ids.plan,
    forms: plan.page.forms,
    values: typedValues(frontMatter),
    quads,
    subjects: [...quads.map(({ subject }) => subject.value), ...parts],
    leftOut: plan.leftOut,
  });
}

/** Expand a plan with what the program adds. The fault is said only if no one field explains it. */
async function expandWhole(
  plan: ReadPlan,
  context: PlanContext,
  judge: Judge,
): Promise<Result<ExpandedPlan, PlanFault>> {
  const whole = await expandPlan(plan.frontMatter, context, addedByProgram(plan));
  if (!whole.ok) {
    return err(notAGraph(whole.error));
  }
  const judged = judge(whole.value);
  return judged === undefined
    ? whole
    : err(notAGraph({ message: `Something in it ${judged.message}.` }));
}

/** Said when a file fails as a whole and each of its fields, tried alone, does not. */
function notAGraph({ message, cause }: Pick<PlanFault, 'message' | 'cause'>): PlanFault {
  const what = 'The file cannot be made into statements, and no one field of it is at fault.';
  const fault: PlanFault = { name: 'bad-value', message: `${what} ${message}` };
  return cause === undefined ? fault : { ...fault, cause };
}

/**
 * Each id of a file that the file gives twice, or that another file gives too. Of a file with the
 * `id` of the plan itself only that is said: it is a copy, so its parts have the same ids as well.
 */
function duplicatesOf(plan: ReadPlan, plans: readonly ReadPlan[]): readonly PlanFault[] {
  const own = idsOf(plan.ids);
  return [...new Set(own)].flatMap((id): readonly PlanFault[] => {
    const places = plans
      .filter((other) => other !== plan && idsOf(other.ids).includes(id))
      .filter((other) => id === plan.ids.plan || other.ids.plan !== plan.ids.plan)
      .map(({ origin }) => `${origin.repository}/${origin.path}`);
    const here = own.indexOf(id) === own.lastIndexOf(id) ? [] : ['another place in this file'];
    const taken = [...here, ...places].join(' and ');
    const message = `The id ${id} is taken by ${taken} as well.`;
    return taken === '' ? [] : [{ name: 'duplicate-id', key: id, message }];
  });
}
