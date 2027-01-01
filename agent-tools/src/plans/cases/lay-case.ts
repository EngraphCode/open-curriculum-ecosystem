/**
 * The set of plans of one case: the base set with the changes of the case made, and each changed
 * file stamped again, so that a case breaks no rule about versions unless it means to.
 *
 * @packageDocumentation
 */

import type { PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import { isOfOldPlans, type PlaceFinder } from '../find-places.js';
import type { GoalFile } from '../goals/read-goals.js';
import { NO_LISTS, type RepositoryLists } from '../list-facts.js';
import type { OntologyFiles } from '../read-ontology.js';
import { aboutRun, type RunOfCase } from './about-run.js';
import { withIds, type Change, type GroundFacts } from './case-form.js';
import { filesFor, filesWith, goalFiles } from './case-files.js';
import { listsOf, registersIn } from './case-lists.js';
import { copyOf, replaceOnce, retitled } from './case-text.js';
import { ontologyStamped, ontologyWith } from './change-ontology.js';
import { basePlans, endedOnMain } from './ended-plans.js';
import { inFolders } from './plan-folders.js';
import {
  agreedPlan,
  repositoryOf,
  stampedPlans,
  toPlanText,
  withIdsBefore,
  type ReadsOntology,
} from './stamp-case.js';

/** What every case is laid over. */
export interface Ground {
  /** The text of each plan, by `<repository>/<path>`. */
  readonly plans: ReadonlyMap<string, string>;
  /**
   * The text of each plan of work that ended before the case begins. They stand in a case that names
   * one of their files or ids, today and on main, so that what they delivered can be restored.
   */
  readonly ended: ReadonlyMap<string, string>;
  readonly records: ReadonlyMap<string, string>;
  readonly ontology: OntologyFiles;
  readonly facts: GroundFacts;
}

export interface LaidCase {
  readonly plans: readonly PlanText[];
  /** The plans that main held. */
  readonly main: readonly PlanText[];
  readonly records: readonly PlanText[];
  /** The files of goals that the case writes, each mark that waits written. The base set has none. */
  readonly goals: readonly GoalFile[];
  /** Those that main held. */
  readonly goalsOnMain: readonly GoalFile[];
  readonly repositories: readonly string[];
  /** Each repository with a request among the records. */
  readonly registers: readonly string[];
  readonly lists: RepositoryLists;
  readonly places: PlaceFinder;
  readonly ontology: OntologyFiles;
}

interface Laying extends RunOfCase {
  readonly plans: Map<string, string>;
  /** How many of the plans ended before the case. The ids of a copy are the same with them and without. */
  readonly ended: number;
  readonly records: Map<string, string>;
  readonly goals: Map<string, string>;
  /** The folder in which the plans of a repository lie, where that is not its top. */
  readonly folders: Map<string, string>;
  main: readonly PlanText[];
  goalsOnMain: readonly GoalFile[];
  listsOnMain: RepositoryLists['onMain'];
  ontology: OntologyFiles;
}

/** Change a file of the set, or say that there is none, or why it cannot be changed. */
function inFile(
  laying: Laying,
  file: string,
  change: (text: string) => Result<string, string>,
): Result<undefined, string> {
  const files = filesWith(laying, file);
  const text = files.get(file);
  const changed = text === undefined ? err('is no file of the set') : change(text);
  if (!changed.ok) {
    return err(`${file} ${changed.error}`);
  }
  files.set(file, changed.value);
  return ok(undefined);
}

/** Keep the ontology as a change has made it. */
function withOntology(
  laying: Laying,
  changed: Result<OntologyFiles, string>,
): Result<undefined, string> {
  if (!changed.ok) {
    return changed;
  }
  laying.ontology = changed.value;
  return ok(undefined);
}

function copy(
  laying: Laying,
  { copy: file, to, title }: Extract<Change, { copy: string }>,
): Result<undefined, string> {
  const text = laying.plans.get(file);
  if (text === undefined) {
    return err(`${file} is no plan of the set`);
  }
  laying.plans.set(to, retitled(copyOf(text, laying.plans.size - laying.ended), title));
  return ok(undefined);
}

function move(laying: Laying, file: string, to: string): Result<undefined, string> {
  const files = filesWith(laying, file);
  const text = files.get(file);
  if (text === undefined) {
    return err(`${file} is no file of the set`);
  }
  files.delete(file);
  files.set(to, text);
  return ok(undefined);
}

function make(laying: Laying, change: Change): Result<undefined, string> {
  if ('ontology' in change) {
    return withOntology(laying, ontologyWith(laying.ontology, change));
  }
  if ('stampOntology' in change) {
    return withOntology(laying, ontologyStamped(laying.ontology));
  }
  if ('from' in change) {
    return inFile(laying, change.in, (text) => replaceOnce(text, change.from, change.to));
  }
  if ('copy' in change) {
    return copy(laying, change);
  }
  if ('move' in change) {
    return move(laying, change.move, change.to);
  }
  return makeWhole(laying, change);
}

/** Make a change to a file as a whole, or to the run. */
function makeWhole(laying: Laying, change: Change): Result<undefined, string> {
  if ('remove' in change) {
    return [laying.plans, laying.records, laying.goals].some((files) => files.delete(change.remove))
      ? ok(undefined)
      : err(`${change.remove} is no file of the set`);
  }
  if ('write' in change) {
    filesFor(laying, change.text).set(change.write, change.text);
    return ok(undefined);
  }
  if ('plansOf' in change) {
    laying.folders.set(change.plansOf, change.lieIn);
    return ok(undefined);
  }
  aboutRun(laying, change);
  return ok(undefined);
}

function layingOver({ plans, records, ontology, facts }: Ground, ended: number): Laying {
  return {
    plans: new Map(plans),
    ended,
    records: new Map(records),
    goals: new Map(),
    before: new Map(),
    places: new Set(facts.places),
    withPlans: new Set(),
    unread: new Set(),
    repositories: new Set([...plans.keys()].map(repositoryOf)),
    kept: new Set(),
    lists: new Map(),
    folders: new Map(),
    main: [],
    goalsOnMain: [],
    listsOnMain: NO_LISTS.onMain,
    ontology,
  };
}

/** Agree to a plan as it now stands, and keep that agreement. */
async function agree(
  laying: Laying,
  file: string,
  reads: ReadsOntology,
): Promise<Result<undefined, string>> {
  laying.kept.add(`agreement of ${file}`);
  const agreed = await agreedPlan(laying, file, reads);
  return inFile(laying, file, () => agreed);
}

/** Lay the changes of a case over the base set, or say which of them cannot be made. */
export async function layCase(
  ground: Ground,
  changes: readonly Change[],
  reads: ReadsOntology,
): Promise<Result<LaidCase, string>> {
  const base = basePlans(ground, changes);
  const laying = layingOver({ ...ground, plans: base }, base.size - ground.plans.size);
  laying.main = endedOnMain(ground, base);
  for (const change of changes) {
    if ('mainHeldThis' in change) {
      const held = await stampedPlans(laying, base, reads);
      if (!held.ok) {
        return held;
      }
      laying.main = held.value;
      laying.goalsOnMain = goalFiles(laying.goals);
      laying.listsOnMain = listsOf(laying);
      continue;
    }
    const made =
      'agree' in change
        ? await agree(laying, change.agree, reads)
        : make(laying, withIds(change, ground.facts.ids));
    if (!made.ok) {
      return made;
    }
  }
  const now = await stampedPlans(laying, base, reads);
  if (!now.ok) {
    return now;
  }
  const { records, before, places, withPlans, unread, repositories, folders, main, ontology } =
    laying;
  return ok({
    main: inFolders(main, folders),
    plans: inFolders(withIdsBefore(now.value, before), folders),
    records: [...records].map(([file, text]) => ({ ...toPlanText(file, text), isRecord: true })),
    goals: goalFiles(laying.goals),
    goalsOnMain: laying.goalsOnMain,
    repositories: [...repositories],
    registers: registersIn(records),
    lists: { today: listsOf(laying), onMain: laying.listsOnMain },
    places: {
      repositories: [...repositories].filter((repository) => !unread.has(repository)),
      isThere: async (place) => places.has(place),
      plansAt: async (place) => (isOfOldPlans(place) || withPlans.has(place) ? [place] : []),
    },
    ontology,
  });
}
