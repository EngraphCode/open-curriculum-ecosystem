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
import { addressesOf, withoutPlanId, type PlanIds } from './plan-ids.js';
import { addedByProgram } from './program-keys.js';
import type { PlanFileParts } from './read-front-matter.js';
import type { PlanFault, PlanOrigin } from './types.js';

/** A file whose fields, page and ids could be read. */
export interface ReadPlan extends PlanFileParts {
  readonly origin: PlanOrigin;
  readonly ids: PlanIds;
}

export interface LoadedPlan {
  readonly origin: PlanOrigin;
  readonly quads: readonly Quad[];
  /** Everything in the plan that a rule could find a fault in. */
  readonly subjects: readonly string[];
}

/**
 * Turn one plan into statements.
 *
 * @param plan - the plan
 * @param plans - every plan that could be read, among which no other may have its id
 * @param context - what to expand it with
 * @param known - every address that a link may point to, or nothing where that is not known
 */
export async function loadPlan(
  plan: ReadPlan,
  plans: readonly ReadPlan[],
  context: PlanContext,
  known: ReadonlySet<string> | undefined,
): Promise<Result<LoadedPlan, readonly PlanFault[]>> {
  const { frontMatter, ids, origin } = plan;
  const links = known === undefined ? undefined : judgeLinks(context.base, known);
  const judge: Judge = (expanded) => judgeValues(expanded) ?? links?.(expanded);
  const early = [...duplicatesOf(plan, plans), ...valuesForGroups(frontMatter, context.context)];
  const whole = await expandWhole(plan, context, judge);
  if (!whole.ok) {
    const found = await findFaults(ids.plan, withoutPlanId(frontMatter), context, judge);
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
  return ok({ origin, quads, subjects: [...addressesOf(ids, context.base), ...subjectsOf(quads)] });
}

/** Expand a plan with what the program adds. The fault is said only if no one field explains it. */
async function expandWhole(
  { frontMatter, ids, origin, page }: ReadPlan,
  context: PlanContext,
  judge: Judge,
): Promise<Result<ExpandedPlan, PlanFault>> {
  const added = addedByProgram(origin.repository, page);
  const whole = await expandPlan(ids.plan, frontMatter, context, added);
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

function duplicatesOf(plan: ReadPlan, plans: readonly ReadPlan[]): readonly PlanFault[] {
  const others = plans.filter((other) => other !== plan && other.ids.plan === plan.ids.plan);
  const places = others.map(({ origin }) => `${origin.repository}/${origin.path}`).join(' and ');
  const message = `The id of this file is taken by ${places} as well.`;
  return others.length === 0 ? [] : [{ name: 'duplicate-id', key: plan.ids.plan, message }];
}

/** Every subject, and every nameless part that is only pointed to. */
function subjectsOf(quads: readonly Quad[]): readonly string[] {
  return quads.flatMap(({ subject, object }) =>
    object.termType === 'BlankNode' ? [subject.value, object.value] : [subject.value],
  );
}
