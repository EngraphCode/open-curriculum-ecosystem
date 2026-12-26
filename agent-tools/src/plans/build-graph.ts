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
import type { DerivedRelation, ReadyRelation, RuleQuery } from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { madeBy, withDerivedPlaces } from './derived-places.js';
import type { TextFile } from './file-system.js';
import type { PlaceFinder } from './find-places.js';
import { headingsOf } from './headings.js';
import { listFacts, type RepositoryLists } from './list-facts.js';
import { mainFacts, type RelationError } from './main-facts.js';
import { markTermsOf, type MarkTerms } from './mark-terms.js';
import { markFacts, marksOf } from './marks.js';
import { refuseUnknownGraphsOfRules } from './named-graphs.js';
import { placeFacts } from './place-facts.js';
import { saidFacts } from './said-facts.js';
import { QUERY_ENDING, type OntologyFiles } from './read-ontology.js';
import type { PlanSet } from './read-roots.js';
import { namesOnce } from './names-once.js';
import { readThemes, readTurtle } from './read-turtle.js';
import { deriveFrom, readRelations, relationFiles } from './relations.js';
import { markFact, ruleFacts, rulesInShapes } from './rule-facts.js';
import { classesOfParts, partFacts, runFacts, withTerms, type NoTermError } from './run-facts.js';
import { ANSWER_BASE, PLAN, PLAN_BASE, RELATION_BASE, RULE_BASE, SHACL } from './vocabulary.js';
import { oneWordEach, wordsOf } from './words.js';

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

/** All that one run is made over: the plans, and with which others those of each repository are read. */
export interface RunSet extends PlanSet {
  readonly lists: RepositoryLists;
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

/** Read the terms, for each of which the context has one word at most. */
function readTerms({ context, terms }: OntologyFiles): Result<readonly Quad[], CouldNotRunError> {
  const words = oneWordEach(context.text);
  return words.ok ? readTurtle(terms) : words;
}

/** Read the ontology from the text of its files. */
export function readOntology(files: OntologyFiles): Result<PlanningOntology, CouldNotRunError> {
  const terms = readTerms(files);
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
    markTerms: markTermsOf(terms.value, files.context.text),
    headings: headingsOf(terms.value),
    relations: relations.value,
    shapes,
    ruleQueries,
  });
}

/**
 * What a file of plans is read with, on main as today. A request stands in a register, which not
 * every run reads, so a link to one may lead to nothing that was given. Work that changes no file
 * says so with an empty list, and a rule says which plan may.
 */
export const formsOf = ({
  context,
  headings,
}: Pick<PlanningOntology, 'context' | 'headings'>): FrontMatterOptions => ({
  context,
  headings,
  base: PLAN_BASE,
  mayLeadOutside: wordsFor(`${PLAN}toRequest`, context),
  mayBeEmpty: wordsFor(`${PLAN}writes`, context),
});

/** The word that a plan has for a property, where the context has one. */
const wordsFor = (property: string, context: string): ReadonlySet<string> =>
  new Set([...wordsOf(context)].flatMap(([address, word]) => (address === property ? [word] : [])));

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

/**
 * Make one graph of the plans, the decision records, the terms of the ontology, what the
 * program finds out about the run, and the relations that are derived from all of these.
 *
 * While any file cannot be read there is no graph: the error is every fault of
 * every file. Nor is there one where a relation cannot be derived, or where the ontology has no term
 * for something that the program found out.
 */
export async function buildGraph(
  { plans, records, repositories, registers = [], main, lists }: RunSet,
  ontology: PlanningOntology,
  places: PlaceFinder,
): Promise<Result<PlanningGraph, readonly (FrontMatterError | RelationError | NoTermError)[]>> {
  const { classes, context, markTerms, relations, terms } = ontology;
  const files = [...plans, ...records];
  const loaded = await loadFrontMatter(files, formsOf(ontology));
  if (!loaded.ok) {
    return loaded;
  }
  const { quads, origins, typed } = loaded.value;
  const words = wordsOf(context);
  const found = [
    ...runFacts({ repositories, registers }, places),
    ...listFacts(lists.today),
    ...(await placeFacts(quads, { places, typed, origins, words })),
    ...saidFacts(quads, origins),
    ...markFacts(marksOf(loaded.value, markTerms)),
  ];
  const facts = withTerms(found, terms);
  if (!facts.ok) {
    return err([facts.error]);
  }
  const held = mainFacts(main, lists.onMain, ontology);
  if (!held.ok) {
    return err([held.error]);
  }
  const stated = [...terms, ...facts.value, ...quads, ...partFacts(quads, classes)];
  const derived = deriveFrom(stated, held.value, relations);
  if (!derived.ok) {
    return err([{ ...derived.error, name: 'bad-relation' }]);
  }
  return ok({
    stated,
    derived: derived.value,
    quads: [...stated, ...derived.value.flatMap(({ quads: made }) => made)],
    origins,
    wholes: new Set(
      quads
        .filter(({ predicate }) => predicate.value === `${PLAN}readFrom`)
        .map(({ subject }) => subject.value),
    ),
    words,
    onMain: held.value,
  });
}
