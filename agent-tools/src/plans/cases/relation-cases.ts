/**
 * The cases of the relations: what each has to make of a set of plans, and what it may not.
 *
 * @remarks A relation that finds nothing breaks no rule, so no case of a rule need miss it. Here each
 * relation is held to statements of its own.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { Quad } from '@oaknational/graph-core/term';
import type { DerivedRelation } from '@oaknational/graph-validate';
import type { Result } from '@oaknational/result';

import type { PlanningOntology } from '../build-graph.js';
import type { PlanCheck } from '../check-plans.js';
import { QUERY_ENDING } from '../read-ontology.js';
import { PLAN, PLAN_BASE } from '../vocabulary.js';
import type { Change, RelationCases, RelationSet } from './case-form.js';
import { putIds } from './lay-case.js';

/** The name of a relation, from that of its file. */
export const relationName = (file: string): string => posix.basename(file, QUERY_ENDING);

/** One side of a statement as a case writes it: a term by its name, and a plan by its id. */
const shortOf = (address: string): string =>
  [PLAN, PLAN_BASE].reduce((text, start) => text.replace(start, ''), address);

/** Statements as a case writes them: `<id> <property> <id>`. */
export const statementsOf = (quads: readonly Quad[]): ReadonlySet<string> =>
  new Set(
    quads.map(({ subject, predicate, object }) =>
      [subject, predicate, object].map(({ value }) => shortOf(value)).join(' '),
    ),
  );

/** How what a relation made differs from what a set says of it, as lines. */
export function relationDifferences(
  { makes, makesNot }: RelationSet,
  made: ReadonlySet<string>,
  ids: Readonly<Record<string, string>>,
): readonly string[] {
  return [
    ...makes.filter((one) => !made.has(putIds(one, ids))).map((one) => `does not make "${one}"`),
    ...makesNot.filter((one) => made.has(putIds(one, ids))).map((one) => `makes "${one}"`),
  ];
}

const madeIn = (derived: readonly DerivedRelation[], relation: string): readonly Quad[] =>
  derived.find(({ name }) => relationName(name) === relation)?.quads ?? [];

/** The relations with no case, and the cases of none. */
function unmatched(
  cases: readonly RelationCases[],
  { relations }: PlanningOntology,
): readonly string[] {
  const known = relations.map(({ name }) => relationName(name));
  const covered = cases.map(({ relation }) => relation);
  return [
    ...known.filter((name) => !covered.includes(name)).map((name) => `${name} has no case`),
    ...covered
      .filter((name, at) => !known.includes(name) || covered.indexOf(name) !== at)
      .map((name) => `${name} is no relation, or has its cases twice`),
  ];
}

/** How one set differs from what its case says, as lines. */
function judgeSet(
  relation: string,
  set: RelationSet,
  laid: Result<PlanCheck, string>,
  ids: Readonly<Record<string, string>>,
): readonly string[] {
  if (!laid.ok) {
    return [`cannot be run: ${laid.error}`];
  }
  const { faults, graph } = laid.value;
  if (graph === undefined) {
    const why = faults.map(({ place, message }) => `${place} ${message}`).join(' ');
    return [`cannot be run: ${why}`];
  }
  return relationDifferences(set, statementsOf(madeIn(graph.derived, relation)), ids);
}

/** How the sets of every relation differ from what their cases say, each as a line. */
export async function judgeRelations(
  cases: readonly RelationCases[],
  ontology: PlanningOntology,
  ids: Readonly<Record<string, string>>,
  lay: (changes: readonly Change[]) => Promise<Result<PlanCheck, string>>,
): Promise<readonly string[]> {
  const wrong = [...unmatched(cases, ontology)];
  for (const { relation, sets } of cases) {
    for (const [index, set] of sets.entries()) {
      const lines = judgeSet(relation, set, await lay(set.changes), ids);
      wrong.push(...lines.map((line) => `${relation}, set ${String(index + 1)}, ${line}`));
    }
  }
  return wrong;
}
