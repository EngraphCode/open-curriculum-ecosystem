/**
 * The file of each plan, as statements that a rule can ask for.
 *
 * They are said of the file and never of the plan, since the closed shape of each
 * tier refuses a plan with a property that it does not name. A rule takes the plan
 * as its subject and reaches the file through `plan:holds`: a finding on the file
 * itself is placed in no plan.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import type { PlanOrigin } from '@oaknational/graph-ingest/front-matter';

import { PLAN } from './vocabulary.js';

/**
 * Where the file of each plan is: a statement of its path, and one of the plan that it holds.
 *
 * @param quads - the statements of the plans, in which each plan is held in one repository
 * @param origins - the file of every plan and of every part of one, by its value
 */
export function fileFacts(
  quads: readonly Quad[],
  origins: ReadonlyMap<string, PlanOrigin>,
): readonly Quad[] {
  return quads.flatMap(({ subject, predicate }) => {
    const origin = predicate.value === `${PLAN}heldIn` ? origins.get(subject.value) : undefined;
    if (origin === undefined) {
      return [];
    }
    const file = namedNode(`${subject.value}/file`);
    return [
      quad(file, namedNode(`${PLAN}holds`), subject),
      quad(file, namedNode(`${PLAN}filePath`), literal(origin.path)),
    ];
  });
}
