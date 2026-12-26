/**
 * The ontology's files and the plans' text, to what the rules are run over.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { Quad } from '@oaknational/graph-core/term';
import {
  loadFrontMatter,
  type FrontMatterError,
  type FrontMatterOptions,
  type PlanOrigin,
} from '@oaknational/graph-ingest/front-matter';
import type {
  DerivedRelation,
  GraphError,
  ReadyRelation,
  RuleQuery,
} from '@oaknational/graph-validate';
import { err, mapErr, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { madeBy, withDerivedPlaces } from './derived-places.js';
import type { TextFile } from './file-system.js';
import type { PlaceFinder } from './find-places.js';
import { headingsOf } from './headings.js';
import { mainFacts } from './main-facts.js';
import { markFacts, marksOf, markTermsOf, type MarkTerms } from './marks.js';
import { refuseUnknownGraphsOfRules } from './named-graphs.js';
import { placeFacts } from './place-facts.js';
import { QUERY_ENDING, type OntologyFiles } from './read-ontology.js';
import type { PlanSet } from './read-roots.js';
import { namesOnce } from './names-once.js';
import { readThemes, readTurtle } from './read-turtle.js';
import { deriveFrom, readRelations, relationFiles } from './relations.js';
import { markFact, ruleFacts, rulesInShapes } from './rule-facts.js';
import { classesOfParts, heldFacts, partFacts, runFacts } from './run-facts.js';
import { ANSWER_BASE, PLAN, PLAN_BASE, RELATION_BASE, RULE_BASE, SHACL } from './vocabulary.js';
import { wordsOf } from './words.js';

/** The ontology, read once for any number of runs. */
export interface PlanningOntology {
  /** The text of the JSON-LD context. */
  readonly context: string;
  /** The terms, the themes, and what is said of each rule. */
  readonly terms: readonly Quad[];
  /** The class of what stands under each relationship by which a plan holds a part. */
  readonly classes: ReadonlyMap<string, string>;
  /** What the marks of a plan and of its parts are made by. */
  readonly markTerms: MarkTerms;
  /** Every level-two heading that a page of any level may have. */
  readonly headings: readonly string[];
  /** What is derived from the plans before the rules are run. */
  readonly relations: readonly ReadyRelation[];
  /** Every shape, with the place of each derived property in the closed lists. */
  readonly shapes: readonly Quad[];
  readonly ruleQueries: readonly RuleQuery[];
}

/** A relation that could not be derived. The fault is in the ontology, or in the engine, and in no plan. */
export interface RelationError extends Omit<GraphError, 'name'> {
  readonly name: 'bad-relation';
}

/** The plans of one run as one graph, with the terms of the ontology in it. */
export interface PlanningGraph {
  readonly quads: readonly Quad[];
  /** All of them but the relations that are derived. */
  readonly stated: readonly Quad[];
  /** What each relation made. */
  readonly derived: readonly DerivedRelation[];
  /** What main held, in the graph that the vocabulary has for it. No other statement here is in it. */
  readonly onMain: readonly Quad[];
  /** The file of every plan and of every part of one, by its value. */
  readonly origins: ReadonlyMap<string, PlanOrigin>;
  /** The address of each file's own plan or record, and of none of its parts. */
  readonly wholes: ReadonlySet<string>;
  /** The word that a plan has for a property, by the property's address. */
  readonly words: ReadonlyMap<string, string>;
  /**
   * The terms that the ontology does not have yet, by name. What the program found out in these
   * terms is not in the graph, and no rule can ask for it.
   */
  readonly withoutTerm: readonly string[];
}

/** A rule that is a query has the name of its file, after what the addresses of its rules start with. */
export function toRuleQuery({ path, text }: TextFile, base: string): RuleQuery {
  return { rule: `${base}${posix.basename(path, QUERY_ENDING)}`, text };
}

/** Read the queries of the rules, and all the others, or refuse one by its name or by the graph that it asks. */
function readQueries(
  files: OntologyFiles,
  shapes: readonly Quad[],
  terms: readonly Quad[],
): Result<Record<'ruleQueries' | 'others', readonly RuleQuery[]>, CouldNotRunError> {
  const ruleQueries = files.ruleQueries.map((file) => toRuleQuery(file, RULE_BASE));
  const others = [
    ...files.answerQueries.map((file) => toRuleQuery(file, ANSWER_BASE)),
    ...relationFiles(files.versioned).map((file) => toRuleQuery(file, RELATION_BASE)),
  ];
  const names = namesOnce([
    ...rulesInShapes(shapes),
    ...[...ruleQueries, ...others].map(({ rule }) => rule),
  ]);
  if (!names.ok) {
    return names;
  }
  const asked = new Map(ruleQueries.map(({ rule, text }) => [ruleName(rule), text]));
  const known = refuseUnknownGraphsOfRules(asked, terms);
  return known.ok ? ok({ ruleQueries, others }) : known;
}

/** Read the ontology from the text of its files. */
export function readOntology(files: OntologyFiles): Result<PlanningOntology, CouldNotRunError> {
  const terms = readTurtle(files.terms);
  if (!terms.ok) {
    return terms;
  }
  const themes = readThemes(files.themes);
  if (!themes.ok) {
    return themes;
  }
  const written = readTurtle(files.shapes);
  if (!written.ok) {
    return written;
  }
  const relations = readRelations(files.versioned, terms.value, wordsOf(files.context.text));
  if (!relations.ok) {
    return relations;
  }
  const shapes = withDerivedPlaces(written.value, terms.value, madeBy(relations.value));
  const queries = readQueries(files, written.value, terms.value);
  if (!queries.ok) {
    return queries;
  }
  const { ruleQueries, others } = queries.value;
  return ok({
    context: files.context.text,
    terms: [
      ...terms.value,
      ...themes.value,
      ...ruleFacts(shapes, ruleQueries, others),
      markFact(files.versioned),
    ],
    classes: classesOfParts(terms.value),
    markTerms: markTermsOf(terms.value),
    headings: headingsOf(terms.value),
    relations: relations.value,
    shapes,
    ruleQueries,
  });
}

/** What a file of plans is read with, on main as today. */
export const formsOf = ({
  context,
  headings,
}: Pick<PlanningOntology, 'context' | 'headings'>): FrontMatterOptions => ({
  context,
  headings,
  base: PLAN_BASE,
});

/** Whether there is any rule, without which a check would find nothing wrong. */
export function hasRules({ shapes, ruleQueries }: PlanningOntology): boolean {
  return (
    ruleQueries.length > 0 || shapes.some(({ predicate }) => predicate.value.startsWith(SHACL))
  );
}

/** The name of a rule, from its address. */
export function ruleName(address: string): string {
  return address.startsWith(RULE_BASE) ? address.slice(RULE_BASE.length) : address;
}

/** Every rule by its name: each query, and each shape with an address and a message of its own. */
export function ruleNames({ shapes, ruleQueries }: PlanningOntology): readonly string[] {
  return [...new Set([...ruleQueries.map(({ rule }) => rule), ...rulesInShapes(shapes)])].map(
    ruleName,
  );
}

/** What of a graph hangs on what is stated. */
type Derived = 'quads' | 'stated' | 'derived';

/** A graph with other statements in it, and the relations derived from them again. */
export function withStated<T extends Omit<PlanningGraph, Derived>>(
  graph: T,
  stated: readonly Quad[],
  relations: readonly ReadyRelation[],
): Result<T & Pick<PlanningGraph, Derived>, RelationError> {
  const derived = deriveFrom(stated, graph.onMain, relations);
  return derived.ok
    ? ok({
        ...graph,
        stated,
        derived: derived.value,
        quads: [...stated, ...derived.value.flatMap(({ quads }) => quads)],
      })
    : err({ ...derived.error, name: 'bad-relation' });
}

/**
 * Make one graph of the plans, the decision records, the terms of the ontology, what the
 * program finds out about the run, and the relations that are derived from all of these.
 *
 * While any file cannot be read there is no graph: the error is every fault of
 * every file. Nor is there one where a relation cannot be derived.
 */
export async function buildGraph(
  { plans, records, repositories, main }: PlanSet,
  ontology: PlanningOntology,
  places: PlaceFinder,
): Promise<Result<PlanningGraph, readonly (FrontMatterError | RelationError)[]>> {
  const { classes, context, markTerms, relations, terms } = ontology;
  const files = [...plans, ...records];
  const loaded = await loadFrontMatter(files, formsOf(ontology));
  if (!loaded.ok) {
    return loaded;
  }
  const { quads, origins, typed } = loaded.value;
  const words = wordsOf(context);
  const found = [
    ...runFacts(repositories, places),
    ...(await placeFacts(quads, { places, typed, origins, words })),
    ...markFacts(marksOf(loaded.value, markTerms)),
  ];
  const { facts, withoutTerm } = heldFacts(found, terms);
  const held = mainFacts(main, ontology);
  if (!held.ok) {
    return err([{ ...held.error, name: 'bad-relation' }]);
  }
  const stated = [...terms, ...facts, ...quads, ...partFacts(quads, classes)];
  const graph = {
    origins,
    wholes: new Set(
      quads
        .filter(({ predicate }) => predicate.value === `${PLAN}readFrom`)
        .map(({ subject }) => subject.value),
    ),
    words,
    onMain: held.value.facts,
    withoutTerm: [...new Set([...withoutTerm, ...held.value.withoutTerm])],
  };
  return mapErr(withStated(graph, stated, relations), (error) => [error]);
}
