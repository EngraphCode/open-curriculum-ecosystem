/**
 * One case laid over the base set: the plans and the ontology that it is about.
 *
 * @packageDocumentation
 */

import { err, map, mapErr, ok, type Result } from '@oaknational/result';

import { readOntology, type PlanningOntology } from './build-graph.js';
import { ExpectationSchema, type Expectation } from './expectation.js';
import type { CaseFiles } from './read-case.js';
import { readJson } from './read-json.js';
import { judgeNames, type PlanSet } from './read-roots.js';

/** What a case is laid over. */
export interface CaseGround {
  /** The plans of the base set, by path. */
  readonly base: PlanSet;
  readonly ontology: PlanningOntology;
}

/** What a check or a query of a case is made over. */
export interface LaidCase {
  readonly plans: PlanSet;
  /** The ontology, with the data of the case in its terms. */
  readonly ontology: PlanningOntology;
}

const fileOf = (plan: { readonly repository: string; readonly path: string }): string =>
  `${plan.repository}/${plan.path}`;

/** Lay a case over the base set. A name that leaves nothing out is a mistake in the case. */
function layPlans(
  base: PlanSet,
  own: CaseFiles,
  { without = [], repositories = [] }: Expectation,
): Result<PlanSet, Error> {
  const names = judgeNames(repositories);
  if (!names.ok) {
    return err(new Error(`"repositories": ${names.error.message}`));
  }
  const plans = new Map(base.plans.map((plan) => [fileOf(plan), plan]));
  for (const file of without) {
    if (!plans.delete(file)) {
      return err(new Error(`"without" names ${file}, which is not in the base set`));
    }
  }
  for (const plan of own.plans) {
    plans.set(fileOf(plan), plan);
  }
  return ok({
    plans: [...plans.values()],
    repositories: [...new Set([...base.repositories, ...own.repositories, ...repositories])],
  });
}

/** Add the data of a case's `extra.ttl` to the terms, which the rules see beside the plans. */
function withExtra(
  { name, extra }: CaseFiles,
  ontology: PlanningOntology,
): Result<PlanningOntology, Error> {
  if (extra === undefined) {
    return ok(ontology);
  }
  const read = readOntology({
    context: { path: 'context.jsonld', text: ontology.context },
    terms: [{ path: `${name}/extra.ttl`, text: extra }],
    shapes: [],
    ruleQueries: [],
  });
  return map(
    mapErr(read, (error) => new Error(`${error.name}: ${error.message}`)),
    ({ terms }) => ({ ...ontology, terms: [...ontology.terms, ...terms] }),
  );
}

/** Read what a case says of itself. */
export function readExpectation({ name, expectation }: CaseFiles): Result<Expectation, Error> {
  return readJson(`${name}/case.json`, expectation, ExpectationSchema);
}

/** Lay a case over the base set, and its data over the ontology. */
export function layCase(
  files: CaseFiles,
  expectation: Expectation,
  { base, ontology }: CaseGround,
): Result<LaidCase, Error> {
  const plans = layPlans(base, files, expectation);
  if (!plans.ok) {
    return plans;
  }
  return map(withExtra(files, ontology), (own) => ({ plans: plans.value, ontology: own }));
}
