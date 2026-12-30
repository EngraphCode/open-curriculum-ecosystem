/**
 * What the files of a run say, before anything is found out about them: the pages of its plans and its
 * records, and its goals.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import type { FrontMatterError, FrontMatterGraph } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import { entriesTwice } from './entry-facts.js';
import { formsOf } from './forms.js';
import { readGoals, type GoalFault, type GoalFile, type GoalsRead } from './goals/read-goals.js';
import { loadPlans } from './load-plans.js';
import type { PlanSet } from './read-roots.js';

/** The files of a run. */
interface FilesOfRun extends Pick<PlanSet, 'plans' | 'records'> {
  readonly goals?: readonly GoalFile[];
}

/** What of the ontology the files are read by. */
interface OntologyOfRun {
  readonly context: string;
  readonly headings: readonly string[];
  readonly terms: readonly Quad[];
}

/** Load the pages of a run, and refuse an address of an entry or a gain that another file has too. */
async function loadPages(
  { plans, records }: FilesOfRun,
  ontology: OntologyOfRun,
): Promise<Result<FrontMatterGraph, readonly FrontMatterError[]>> {
  const loaded = await loadPlans([...plans, ...records], formsOf(ontology));
  const twice = loaded.ok ? entriesTwice(plans, loaded.value) : [];
  return twice.length > 0 ? err(twice) : loaded;
}

/** What the files of a run say: its pages, and its goals. */
interface LoadedRun {
  readonly pages: FrontMatterGraph;
  readonly goals: GoalsRead;
}

/** Load the pages and the goals of a run, or give the faults of the pages, or those of the goals. */
export async function loadRun(
  run: FilesOfRun,
  ontology: OntologyOfRun,
): Promise<Result<LoadedRun, readonly (FrontMatterError | GoalFault)[]>> {
  const pages = await loadPages(run, ontology);
  if (!pages.ok) {
    return pages;
  }
  const goals = readGoals(run.goals ?? [], ontology.terms);
  return goals.ok ? ok({ pages: pages.value, goals: goals.value }) : goals;
}
