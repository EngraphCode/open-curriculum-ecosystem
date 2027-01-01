/**
 * What the files of a run say, before anything is found out about them: the pages of its plans and its
 * records, and its goals.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import type { FrontMatterError, FrontMatterGraph } from '@oaknational/graph-ingest/front-matter';
import { err, mapErr, ok, type Result } from '@oaknational/result';

import { entriesTwice } from './entry-facts.js';
import { formsOf } from './forms.js';
import { readGoals, type GoalFault, type GoalFile, type GoalsRead } from './goals/read-goals.js';
import { loadPlans } from './load-plans.js';
import { ANOTHER_COMMIT } from './main-commit.js';
import type { PlanSet } from './read-roots.js';

/** The files of goals of a run. None where nothing is said of them, and then no rule on goals finds anything. */
export interface GoalsOfRun {
  readonly goals?: readonly GoalFile[];
  /** Those that main held. */
  readonly goalsOnMain?: readonly GoalFile[];
}

/** The files of a run. */
interface FilesOfRun
  extends Pick<PlanSet, 'plans' | 'records' | 'isPartOfSet' | 'idsElsewhere'>, GoalsOfRun {}

/** What of the ontology the files are read by. */
interface OntologyOfRun {
  readonly context: string;
  readonly headings: readonly string[];
  readonly terms: readonly Quad[];
}

/** Load the pages of a run, and refuse an address of an entry or a gain that another file has too. */
async function loadPages(
  { plans, records, isPartOfSet = false, idsElsewhere = new Set() }: FilesOfRun,
  ontology: OntologyOfRun,
): Promise<Result<FrontMatterGraph, readonly FrontMatterError[]>> {
  const loaded = await loadPlans([...plans, ...records], {
    ...formsOf(ontology),
    isPartOfSet,
    idsElsewhere,
  });
  const twice = loaded.ok ? entriesTwice(plans, loaded.value) : [];
  return twice.length > 0 ? err(twice) : loaded;
}

/** What the files of a run say: its pages, and its goals. */
interface LoadedRun {
  readonly pages: FrontMatterGraph;
  readonly goals: GoalsRead;
  /** What the goals of main say. */
  readonly goalsThen: GoalsRead['quads'];
}

/** Read the goals of main. A fault in one is told as that of main, where no change of today mends it. */
function readGoalsThen(
  files: readonly GoalFile[],
  terms: readonly Quad[],
): Result<GoalsRead, readonly GoalFault[]> {
  return mapErr(readGoals(files, terms), (faults) =>
    faults.map((fault) => ({
      ...fault,
      isOnMain: true,
      message: `The main branch has it so: ${fault.message} ${ANOTHER_COMMIT}`,
    })),
  );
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
  const then = readGoalsThen(run.goalsOnMain ?? [], ontology.terms);
  if (goals.ok && then.ok) {
    return ok({ pages: pages.value, goals: goals.value, goalsThen: then.value.quads });
  }
  // Those of main go with them, since a file that is left out today is then read on main no more.
  return err([...(goals.ok ? [] : goals.error), ...(then.ok ? [] : then.error)]);
}
