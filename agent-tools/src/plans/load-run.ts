/**
 * What the files of a run say, before anything is found out about them: the pages of its plans and its
 * records, and its goals.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import type { FrontMatterError, FrontMatterGraph } from '@oaknational/graph-ingest/front-matter';
import { err, mapErr, ok, type Result } from '@oaknational/result';

import { entriesTwice, withNoId, type PlanWithEntries } from './entry-facts.js';
import { formsOf } from './forms.js';
import {
  readGoals,
  type GoalFault,
  type GoalFile,
  type GoalFileThen,
  type GoalsRead,
} from './goals/read-goals.js';
import { loadPlans } from './load-plans.js';
import { sayUnread } from './main-unread.js';
import { fileOf } from './places.js';
import { readInPart } from './read-in-part.js';
import type { PlanSet } from './read-roots.js';

/** The files of goals of a run. None where nothing is said of them, and then no rule on goals finds anything. */
export interface GoalsOfRun {
  readonly goals?: readonly GoalFile[];
  /** Those that main held. */
  readonly goalsOnMain?: readonly GoalFileThen[];
}

/** The files of a run. */
interface FilesOfRun
  extends
    Pick<PlanSet, 'plans' | 'records' | 'unread' | 'withFault' | 'isPartOfSet' | 'idsElsewhere'>,
    GoalsOfRun {}

/** What of the ontology the files are read by. */
interface OntologyOfRun {
  readonly context: string;
  readonly headings: readonly string[];
  readonly terms: readonly Quad[];
}

/** Load the pages of a run, and refuse an entry, a gain or the like whose id another file has too, or is no UUIDv7. */
async function loadPages(
  { plans, records, isPartOfSet = false, idsElsewhere = new Set() }: FilesOfRun,
  ontology: OntologyOfRun,
): Promise<Result<FrontMatterGraph, readonly FrontMatterError[]>> {
  const loaded = await loadPlans([...plans, ...records], {
    ...formsOf(ontology),
    isPartOfSet,
    idsElsewhere,
  });
  const faults = loaded.ok ? [...entriesTwice(plans, loaded.value), ...withNoId(plans)] : [];
  return faults.length > 0 ? err(faults) : loaded;
}

/** What the files of a run say: its pages, and its goals. */
interface LoadedRun {
  readonly pages: FrontMatterGraph;
  /** The files with a fault of which the pages have what can be read. */
  readonly inPart: readonly PlanWithEntries[];
  readonly goals: GoalsRead;
  /** What the goals of main say. */
  readonly goalsThen: GoalsRead['quads'];
}

/** Read the goals of main. A fault in one is told as that of main, an error while the commit that is compared has it so. */
export function readGoalsThen(
  files: readonly GoalFileThen[],
  today: readonly GoalFile[],
  terms: readonly Quad[],
): Result<GoalsRead, readonly GoalFault[]> {
  const now = new Set(today.map(fileOf));
  const said = new Map(
    files.map((file) => {
      const isGone = file.isGone === true && !now.has(fileOf(file));
      return [fileOf(file), sayUnread(file.path, file.stood, isGone ? 'gone' : undefined)];
    }),
  );
  return mapErr(readGoals(files, terms), (faults) =>
    faults.map((fault) => ({
      ...fault,
      isOnMain: true,
      message: `${said.get(fileOf(fault)) ?? ''} There: ${fault.message}`,
    })),
  );
}

/** Read the goals of a run, of today and of main, or give the faults of both. */
function readGoalsOf(
  { goals = [], goalsOnMain = [] }: GoalsOfRun,
  terms: readonly Quad[],
): Result<Pick<LoadedRun, 'goals' | 'goalsThen'>, readonly GoalFault[]> {
  const today = readGoals(goals, terms);
  const then = readGoalsThen(goalsOnMain, goals, terms);
  return today.ok && then.ok
    ? ok({ goals: today.value, goalsThen: then.value.quads })
    : // Those of main go with them, since a file that is left out today is then read on main no more.
      err([...(today.ok ? [] : today.error), ...(then.ok ? [] : then.error)]);
}

/**
 * Load the pages and the goals of a run, or give the faults of the pages, or those of the goals. What can be read
 * of the files that were left out for a fault is loaded with the pages. No fault of them is given again, but an id
 * that one of them shares with a file of these pages is a fault of both.
 */
export async function loadRun(
  run: FilesOfRun,
  ontology: OntologyOfRun,
): Promise<Result<LoadedRun, readonly (FrontMatterError | GoalFault)[]>> {
  const pages = await loadPages(run, ontology);
  if (!pages.ok) {
    return pages;
  }
  const goals = readGoalsOf(run, ontology.terms);
  if (!goals.ok) {
    return goals;
  }
  const { plans, withFault = [], unread = [] } = run;
  const whole = { plans, pages: pages.value, noPlans: new Set(unread.map(fileOf)) };
  const all = await readInPart(withFault, whole, formsOf(ontology));
  return all.ok ? ok({ ...all.value, ...goals.value }) : all;
}
