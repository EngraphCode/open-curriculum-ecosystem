/**
 * The set of plans of one case: the base set with the changes of the case made, and each changed
 * file stamped again, so that a case breaks no rule about versions unless it means to.
 *
 * @packageDocumentation
 */

import type { PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { TextFile } from '../file-system.js';
import type { PlaceFinder } from '../find-places.js';
import type { OntologyFiles } from '../read-ontology.js';
import { stampedVersion } from '../stamp-ontology.js';
import type { Change, GroundFacts } from './case-form.js';
import { agreedAsItStands, copyOf, MINT, replaceOnce, retitled, stamped } from './case-text.js';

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
  readonly records: readonly PlanText[];
  readonly repositories: readonly string[];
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
  readonly kept: Set<string>;
  ontology: OntologyFiles;
}

const repositoryOf = (file: string): string => file.slice(0, file.indexOf('/'));

const toPlanText = (file: string, text: string): PlanText => ({
  repository: repositoryOf(file),
  path: file.slice(file.indexOf('/') + 1),
  text,
});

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

/** The ontology with another text in one of its files. */
function withFile(
  { answerQueries, context, terms, themes, shapes, ruleQueries, versioned }: OntologyFiles,
  path: string,
  text: string,
): OntologyFiles {
  const put = (files: readonly TextFile[]): readonly TextFile[] =>
    files.map((file) => (file.path === path ? { path, text } : file));
  return {
    context: context.path === path ? { path, text } : context,
    terms: put(terms),
    themes: put(themes),
    answerQueries: put(answerQueries),
    shapes: put(shapes),
    ruleQueries: put(ruleQueries),
    versioned: put(versioned),
  };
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
  const text = laying.plans.get(file);
  if (text === undefined) {
    return err(`${file} is no plan of the set`);
  }
  laying.plans.delete(file);
  laying.plans.set(to, text);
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
  if ('agree' in change) {
    laying.kept.add(`agreement of ${change.agree}`);
    return inFile(laying, change.agree, (text) => ok(agreedAsItStands(text)));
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

/** Put the id in the place of each `{name}`. */
export const putIds = (text: string, ids: Readonly<Record<string, string>>): string =>
  text.replaceAll(/\{([a-z][a-z0-9-]*)\}/gu, (all, name: string) => ids[name] ?? all);

/** Put the ids in a change. */
function withIds(change: Change, ids: Readonly<Record<string, string>>): Change {
  const put = (text: string): string => putIds(text, ids);
  if ('from' in change) {
    return { ...change, from: put(change.from), to: put(change.to) };
  }
  if ('write' in change) {
    return { ...change, text: put(change.text) };
  }
  return 'before' in change ? { ...change, id: put(change.id) } : change;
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
    ontology,
  };
}

/** Lay the changes of a case over the base set, or say which of them cannot be made. */
export function layCase(ground: Ground, changes: readonly Change[]): Result<LaidCase, string> {
  const laying = layingOver(ground);
  for (const change of changes) {
    const made = make(laying, withIds(change, ground.facts.ids));
    if (!made.ok) {
      return made;
    }
  }
  const { plans, records, before, places, unread, repositories, kept, ontology } = laying;
  return ok({
    plans: [...plans].map(([file, text]) => {
      const plan = toPlanText(file, stamped(file, text, ground.plans.get(file), kept));
      const idBefore = before.get(file);
      return idBefore === undefined ? plan : { ...plan, idBefore };
    }),
    records: [...records].map(([file, text]) => ({ ...toPlanText(file, text), isRecord: true })),
    repositories: [...repositories],
    places: {
      repositories: [...repositories].filter((repository) => !unread.has(repository)),
      isThere: async (place) => places.has(place),
    },
    ontology,
  });
}
