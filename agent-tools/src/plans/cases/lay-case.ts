/**
 * The set of plans of one case: the base set with the changes of the case made, and each changed
 * file stamped again, so that a case breaks no rule about versions unless it means to.
 *
 * @packageDocumentation
 */

import type { PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { PlaceFinder } from '../find-places.js';
import { NO_LISTS, type RepositoryLists } from '../list-facts.js';
import { withFile, type OntologyFiles } from '../read-ontology.js';
import { stampedVersion } from '../stamp-ontology.js';
import { withIds, type Change, type GroundFacts } from './case-form.js';
import { listsOf, registersIn } from './case-lists.js';
import { copyOf, MINT, replaceOnce, retitled } from './case-text.js';
import {
  agreedPlan,
  repositoryOf,
  stampedPlans,
  toPlanText,
  type ReadsOntology,
} from './stamp-case.js';

/** What every case is laid over. */
export interface Ground {
  /** The text of each plan, by `<repository>/<path>`. */
  readonly plans: ReadonlyMap<string, string>;
  readonly records: ReadonlyMap<string, string>;
  readonly ontology: OntologyFiles;
  readonly facts: GroundFacts;
}

export interface LaidCase {
  readonly plans: readonly PlanText[];
  /** The plans that main held. */
  readonly main: readonly PlanText[];
  readonly records: readonly PlanText[];
  readonly repositories: readonly string[];
  /** Each repository with a request among the records. */
  readonly registers: readonly string[];
  readonly lists: RepositoryLists;
  readonly places: PlaceFinder;
  readonly ontology: OntologyFiles;
}

interface Laying {
  readonly plans: Map<string, string>;
  readonly records: Map<string, string>;
  readonly before: Map<string, string>;
  readonly places: Set<string>;
  readonly unread: Set<string>;
  readonly repositories: Set<string>;
  readonly readWith: Map<string, readonly string[]>;
  readonly kept: Set<string>;
  main: readonly PlanText[];
  listsOnMain: RepositoryLists['onMain'];
  ontology: OntologyFiles;
}

/** Change a file of the set, or say that there is none, or why it cannot be changed. */
function inFile(
  laying: Laying,
  file: string,
  change: (text: string) => Result<string, string>,
): Result<undefined, string> {
  const files = laying.plans.has(file) ? laying.plans : laying.records;
  const text = files.get(file);
  const changed = text === undefined ? err('is no file of the set') : change(text);
  if (!changed.ok) {
    return err(`${file} ${changed.error}`);
  }
  files.set(file, changed.value);
  return ok(undefined);
}

function inOntology(
  laying: Laying,
  { ontology: path, from, to }: Extract<Change, { ontology: string }>,
): Result<undefined, string> {
  const { answerQueries, themes, versioned } = laying.ontology;
  const file = [...versioned, ...themes, ...answerQueries].find((one) => one.path === path);
  const changed = file === undefined ? err('is no file of it') : replaceOnce(file.text, from, to);
  if (!changed.ok) {
    return err(`the ontology: ${path} ${changed.error}`);
  }
  laying.ontology = withFile(laying.ontology, path, changed.value);
  return ok(undefined);
}

function stampOntology(laying: Laying): Result<undefined, string> {
  const version = stampedVersion(laying.ontology.versioned, MINT);
  if (!version.ok) {
    return err(`the ontology: ${version.error}`);
  }
  laying.ontology = withFile(laying.ontology, version.value.path, version.value.text);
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
  laying.plans.set(to, retitled(copyOf(text, laying.plans.size), title));
  return ok(undefined);
}

function move(laying: Laying, file: string, to: string): Result<undefined, string> {
  const files = laying.plans.has(file) ? laying.plans : laying.records;
  const text = files.get(file);
  if (text === undefined) {
    return err(`${file} is no file of the set`);
  }
  files.delete(file);
  files.set(to, text);
  return ok(undefined);
}

/** Make a change that is about the run, and not about a file. */
function aboutRun(laying: Laying, change: Change): void {
  if ('place' in change) {
    laying.places.add(change.place);
  } else if ('noPlace' in change) {
    laying.places.delete(change.noPlace);
  } else if ('unread' in change) {
    laying.unread.add(change.unread);
  } else if ('repository' in change) {
    laying.repositories.add(change.repository);
  } else if ('listOf' in change) {
    laying.readWith.set(change.listOf, change.readWith);
  } else if ('before' in change) {
    laying.before.set(change.before, change.id);
  } else if ('keep' in change) {
    laying.kept.add(`${change.keep} of ${change.of}`);
  }
}

function make(laying: Laying, change: Change): Result<undefined, string> {
  if ('ontology' in change) {
    return inOntology(laying, change);
  }
  if ('stampOntology' in change) {
    return stampOntology(laying);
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
    return laying.plans.delete(change.remove) || laying.records.delete(change.remove)
      ? ok(undefined)
      : err(`${change.remove} is no file of the set`);
  }
  if ('write' in change) {
    laying.plans.set(change.write, change.text);
    return ok(undefined);
  }
  aboutRun(laying, change);
  return ok(undefined);
}

function layingOver({ plans, records, ontology, facts }: Ground): Laying {
  return {
    plans: new Map(plans),
    records: new Map(records),
    before: new Map(),
    places: new Set(facts.places),
    unread: new Set(),
    repositories: new Set([...plans.keys()].map(repositoryOf)),
    kept: new Set(),
    readWith: new Map(),
    main: [],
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
  const laying = layingOver(ground);
  for (const change of changes) {
    if ('mainHeldThis' in change) {
      const held = await stampedPlans(laying, ground.plans, reads);
      if (!held.ok) {
        return held;
      }
      laying.main = held.value;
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
  const now = await stampedPlans(laying, ground.plans, reads);
  if (!now.ok) {
    return now;
  }
  const { records, before, places, unread, repositories, main, ontology } = laying;
  return ok({
    main,
    plans: now.value.map((plan) => {
      const idBefore = before.get(`${plan.repository}/${plan.path}`);
      return idBefore === undefined ? plan : { ...plan, idBefore };
    }),
    records: [...records].map(([file, text]) => ({ ...toPlanText(file, text), isRecord: true })),
    repositories: [...repositories],
    registers: registersIn(records),
    lists: { today: listsOf(laying), onMain: laying.listsOnMain },
    places: {
      repositories: [...repositories].filter((repository) => !unread.has(repository)),
      isThere: async (place) => places.has(place),
    },
    ontology,
  });
}
