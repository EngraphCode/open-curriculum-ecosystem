/**
 * One plan that could be read, to its statements or its faults.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';

import { parseJsonLdCompatible } from '../jsonld-compatible/index.js';
import { expandPlan, type PlanContext } from './expand.js';
import { findFaults, judgeLinks, judgeValues, type Judge } from './find-faults.js';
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
  const { frontMatter, ids, origin, page } = plan;
  const links = known === undefined ? undefined : judgeLinks(context.base, known);
  const judge: Judge = (expanded) => judgeValues(expanded) ?? links?.(expanded);
  const taken = duplicatesOf(plan, plans);
  const added = addedByProgram(origin.repository, page);
  const whole = await expandPlan(ids.plan, frontMatter, context, added);
  if (!whole.ok || judge(whole.value) !== undefined) {
    const found = await findFaults(ids.plan, withoutPlanId(frontMatter), context, judge);
    return err([...taken, ...(found.length > 0 ? found : [NOT_A_GRAPH])]);
  }
  const parsed = await parseJsonLdCompatible(whole.value.document);
  if (!parsed.ok || taken.length > 0) {
    return err(parsed.ok ? taken : [...taken, NOT_A_GRAPH]);
  }
  const quads = [...parsed.value.dataset];
  return ok({ origin, quads, subjects: [...addressesOf(ids, context.base), ...subjectsOf(quads)] });
}

/** Said when no one field is at fault, as when the fields are nested too deep. */
const NOT_A_GRAPH: PlanFault = {
  name: 'bad-value',
  message: 'The file cannot be made into statements, and no one field of it is at fault.',
};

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
