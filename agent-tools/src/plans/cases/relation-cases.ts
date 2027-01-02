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
import type { DerivedRelation, ReadyRelation } from '@oaknational/graph-validate';
import type { Result } from '@oaknational/result';

import type { PlanningOntology } from '../build-graph.js';
import type { PlanCheck } from '../check-plans.js';
import { QUERY_ENDING } from '../read-ontology.js';
import { PLAN, PLAN_BASE } from '../vocabulary.js';
import { NOTHING, notOfPages, otherwiseThan } from './case-differences.js';
import { putIds, type Change, type RelationCases, type RelationSet } from './case-form.js';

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

/** The form of a statement in a case, by the names of the ids in `ground.json`. */
const STATEMENT = /^\{([^{}]+)\} (\S+) \{([^{}]+)\}$/u;

/** Why a relation could never make this statement, or nothing. */
function whyNever(
  statement: string,
  properties: readonly string[],
  ids: Readonly<Record<string, string>>,
): string | undefined {
  const [, subject, property, object] = STATEMENT.exec(statement) ?? [];
  if (subject === undefined || property === undefined || object === undefined) {
    return 'which is not written as `{name} property {name}`.';
  }
  const unknown = [subject, object].find((name) => !Object.hasOwn(ids, name));
  if (unknown !== undefined) {
    return `and \`ground.json\` has no id "${unknown}".`;
  }
  return properties.includes(property)
    ? undefined
    : `and this relation makes no "${property}", but "${properties.join('", "')}".`;
}

/**
 * The statements of a set that its relation could never make, as lines. A twin that says one would
 * pass whatever the relation does.
 */
export function neverMade(
  { makes, makesNot }: RelationSet,
  relation: ReadyRelation,
  ids: Readonly<Record<string, string>>,
): readonly string[] {
  const properties = [...new Set(relation.makes.map(({ predicate }) => shortOf(predicate)))];
  return [...makes, ...makesNot].flatMap((one) => {
    const why = whyNever(one, properties, ids);
    return why === undefined ? [] : [`says "${one}", ${why}`];
  });
}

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
  const { faults, toReview, notCertain = [], graph } = laid.value;
  if (graph === undefined) {
    const why = faults.map(({ place, message }) => `${place} ${message}`).join(' ');
    return [`cannot be run: ${why}`];
  }
  // A set is plans that may stand, as a twin of a rule is, but for what the case itself names.
  return [
    ...otherwiseThan(
      { faults: notOfPages(faults, set.also), toReview, notCertain },
      { ...NOTHING, faults: set.also },
    ),
    ...relationDifferences(set, statementsOf(madeIn(graph.derived, relation)), ids),
  ];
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
    const ready = ontology.relations.find(({ name }) => relationName(name) === relation);
    for (const [index, set] of sets.entries()) {
      const never = ready === undefined ? [] : neverMade(set, ready, ids);
      const lines = never.length > 0 ? never : judgeSet(relation, set, await lay(set.changes), ids);
      wrong.push(...lines.map((line) => `${relation}, set ${String(index + 1)}, ${line}`));
    }
  }
  return wrong;
}
