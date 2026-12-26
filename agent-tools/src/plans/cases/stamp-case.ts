/**
 * The stamp of the plans of a case, each of which the case changed, so that a case says the one
 * thing that it changes, and nothing of the version that follows from it.
 *
 * @packageDocumentation
 */

import type { PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { PlanningOntology } from '../build-graph.js';
import type { CouldNotRunError } from '../command-result.js';
import type { OntologyFiles } from '../read-ontology.js';
import { agreedAsItStands, stamped } from './case-text.js';

/** Reads the ontology from its files, which a case may have changed. */
export type ReadsOntology = (files: OntologyFiles) => Result<PlanningOntology, CouldNotRunError>;

/** The plans of a case, what it keeps of them, and the files of the ontology, as they stand. */
interface Stamped {
  readonly plans: ReadonlyMap<string, string>;
  readonly kept: ReadonlySet<string>;
  readonly ontology: OntologyFiles;
}

export const repositoryOf = (file: string): string => file.slice(0, file.indexOf('/'));

export const toPlanText = (file: string, text: string): PlanText => ({
  repository: repositoryOf(file),
  path: file.slice(file.indexOf('/') + 1),
  text,
});

/** Each plan with the id that its file had before, where the case gives one. */
export const withIdsBefore = (
  plans: readonly PlanText[],
  before: ReadonlyMap<string, string>,
): readonly PlanText[] =>
  plans.map((plan) => {
    const idBefore = before.get(`${plan.repository}/${plan.path}`);
    return idBefore === undefined ? plan : { ...plan, idBefore };
  });

/** Every plan as it now stands, each that the case changed stamped by the ontology as it now stands. */
export async function stampedPlans(
  { plans, kept, ontology: files }: Stamped,
  base: ReadonlyMap<string, string>,
  reads: ReadsOntology,
): Promise<Result<readonly PlanText[], string>> {
  const all: PlanText[] = [];
  for (const [file, text] of plans) {
    const plan = toPlanText(file, text);
    if (text === base.get(file)) {
      all.push(plan);
      continue;
    }
    const ontology = reads(files);
    if (!ontology.ok) {
      return err(ontology.error.message);
    }
    all.push({ ...plan, text: await stamped(plan, kept, ontology.value) });
  }
  return ok(all);
}

/** The text of a plan with its agreement made to it as it now stands. */
export async function agreedPlan(
  { plans, ontology: files }: Pick<Stamped, 'plans' | 'ontology'>,
  file: string,
  reads: ReadsOntology,
): Promise<Result<string, string>> {
  const text = plans.get(file);
  if (text === undefined) {
    return err('is no plan of the set');
  }
  const ontology = reads(files);
  return ontology.ok
    ? agreedAsItStands(toPlanText(file, text), ontology.value)
    : err(ontology.error.message);
}
