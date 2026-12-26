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
import { parseTurtle } from '@oaknational/graph-ingest/turtle';
import {
  derive,
  type GraphError,
  type ReadyRelation,
  type RuleQuery,
} from '@oaknational/graph-validate';
import { err, mapErr, ok, type Result } from '@oaknational/result';

import type { TextFile } from './file-system.js';
import type { PlaceFinder } from './find-places.js';
import { mainFacts } from './main-facts.js';
import { markFacts, marksOf, markTermsOf, type MarkTerms } from './marks.js';
import { placeFacts } from './place-facts.js';
import { QUERY_ENDING, type OntologyFiles } from './read-ontology.js';
import type { PlanSet } from './read-roots.js';
import { readRelations } from './relations.js';
import { markFact, ruleFacts, rulesInShapes } from './rule-facts.js';
import { classesOfParts, heldFacts, partFacts, runFacts } from './run-facts.js';
import {
  PLAN,
  PLAN_BASE,
  RDFS_LABEL,
  RDFS_SUB_PROPERTY_OF,
  RULE_BASE,
  SHACL,
} from './vocabulary.js';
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
  readonly shapes: readonly Quad[];
  readonly ruleQueries: readonly RuleQuery[];
}

/** A file of the ontology that is not Turtle. */
export interface OntologyError {
  readonly name: 'bad-turtle';
  /** Opens with the file's path. */
  readonly message: string;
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

/** Read each file by itself, as Turtle, and put their statements together. The first that is not Turtle is the error. */
export function readTurtle(files: readonly TextFile[]): Result<readonly Quad[], OntologyError> {
  const quads: Quad[] = [];
  for (const { path, text } of files) {
    const parsed = parseTurtle(text);
    if (!parsed.ok) {
      const { error } = parsed;
      const why =
        error.kind === 'turtle-syntax'
          ? error.message
          : `a ${error.termType} cannot be the ${error.position} of a statement`;
      return err({ name: 'bad-turtle', message: `${path}: ${why}` });
    }
    quads.push(...parsed.value.dataset);
  }
  return ok(quads);
}

/** The label of each property that is a section of the page. */
function headingsOf(terms: readonly Quad[]): readonly string[] {
  const sections = new Set(
    terms
      .filter(
        ({ predicate, object }) =>
          predicate.value === RDFS_SUB_PROPERTY_OF && object.value === `${PLAN}section`,
      )
      .map(({ subject }) => subject.value),
  );
  return terms.flatMap(({ subject, predicate, object }) =>
    predicate.value === RDFS_LABEL && sections.has(subject.value) && object.termType === 'Literal'
      ? [object.value]
      : [],
  );
}

/** A rule that is a query has the name of its file, after what the addresses of its rules start with. */
export function toRuleQuery({ path, text }: TextFile, base: string): RuleQuery {
  return { rule: `${base}${posix.basename(path, QUERY_ENDING)}`, text };
}

/** Read the ontology from the text of its files. */
export function readOntology(
  files: OntologyFiles,
): Result<PlanningOntology, OntologyError | GraphError> {
  const terms = readTurtle(files.terms);
  if (!terms.ok) {
    return terms;
  }
  const shapes = readTurtle(files.shapes);
  if (!shapes.ok) {
    return shapes;
  }
  const relations = readRelations(files.versioned, terms.value);
  if (!relations.ok) {
    return relations;
  }
  const ruleQueries = files.ruleQueries.map((file) => toRuleQuery(file, RULE_BASE));
  return ok({
    context: files.context.text,
    terms: [...terms.value, ...ruleFacts(shapes.value, ruleQueries), markFact(files.versioned)],
    classes: classesOfParts(terms.value),
    markTerms: markTermsOf(terms.value),
    headings: headingsOf(terms.value),
    relations: relations.value,
    shapes: shapes.value,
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

/** A graph with other statements in it, and the relations derived from them again. */
export function withStated<T extends Omit<PlanningGraph, 'quads' | 'stated'>>(
  graph: T,
  stated: readonly Quad[],
  relations: readonly ReadyRelation[],
): Result<T & Pick<PlanningGraph, 'quads' | 'stated'>, RelationError> {
  const derived = derive([...stated, ...graph.onMain], relations);
  return derived.ok
    ? ok({ ...graph, stated, quads: [...stated, ...derived.value] })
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
