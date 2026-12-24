/**
 * The ontology's files and the plans' text, to what the rules are run over.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import {
  loadFrontMatter,
  type FrontMatterError,
  type PlanOrigin,
} from '@oaknational/graph-ingest/front-matter';
import { parseTurtle } from '@oaknational/graph-ingest/turtle';
import type { RuleQuery } from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';

import { fileFacts } from './file-facts.js';
import type { TextFile } from './file-system.js';
import { QUERY_ENDING, type OntologyFiles } from './read-ontology.js';
import type { PlanSet } from './read-roots.js';
import {
  PLAN,
  PLAN_BASE,
  PLAN_REPOSITORY,
  RDF_TYPE,
  RDFS_LABEL,
  RDFS_RANGE,
  REPOSITORY_BASE,
  RULE_BASE,
  SHACL,
} from './vocabulary.js';
import { wordsOf } from './words.js';

/** The ontology, read once for any number of runs. */
export interface PlanningOntology {
  /** The text of the JSON-LD context. */
  readonly context: string;
  readonly terms: readonly Quad[];
  /** Every level-two heading that a page of any tier may have. */
  readonly headings: readonly string[];
  readonly shapes: readonly Quad[];
  readonly ruleQueries: readonly RuleQuery[];
}

/** A file of the ontology that is not Turtle. */
export interface OntologyError {
  readonly name: 'bad-turtle';
  /** Opens with the file's path. */
  readonly message: string;
}

/** The plans of one run as one graph, with the terms of the ontology in it. */
export interface PlanningGraph {
  readonly quads: readonly Quad[];
  /** The file of every plan and of every part of one, by its value. */
  readonly origins: ReadonlyMap<string, PlanOrigin>;
  /** The word that a plan has for a property, by the property's address. */
  readonly words: ReadonlyMap<string, string>;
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

/** The labels of the properties whose value is a section of the page. */
function headingsOf(terms: readonly Quad[]): readonly string[] {
  const sections = new Set(
    terms
      .filter(
        ({ predicate, object }) =>
          predicate.value === RDFS_RANGE &&
          object.termType === 'NamedNode' &&
          object.value === `${PLAN}Section`,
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
export function readOntology(files: OntologyFiles): Result<PlanningOntology, OntologyError> {
  const terms = readTurtle(files.terms);
  if (!terms.ok) {
    return terms;
  }
  const shapes = readTurtle(files.shapes);
  return shapes.ok
    ? ok({
        context: files.context.text,
        terms: terms.value,
        headings: headingsOf(terms.value),
        shapes: shapes.value,
        ruleQueries: files.ruleQueries.map((file) => toRuleQuery(file, RULE_BASE)),
      })
    : shapes;
}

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
  const ofShapes = shapes.flatMap(({ subject, predicate }) =>
    predicate.value === `${SHACL}message` && subject.termType === 'NamedNode'
      ? [subject.value]
      : [],
  );
  return [...new Set([...ruleQueries.map(({ rule }) => rule), ...ofShapes])].map(ruleName);
}

/**
 * Make one graph of the plans, the file of each, the terms of the ontology, and a
 * statement for each repository read, so that one with no plan is in the graph too.
 *
 * While any file cannot be read there is no graph: the error is every fault of
 * every file.
 */
export async function buildGraph(
  { plans, repositories }: PlanSet,
  { context, headings, terms }: PlanningOntology,
): Promise<Result<PlanningGraph, readonly FrontMatterError[]>> {
  const loaded = await loadFrontMatter(plans, { context, headings, base: PLAN_BASE });
  if (!loaded.ok) {
    return loaded;
  }
  const { quads, origins } = loaded.value;
  const roots = repositories.map((repository) =>
    quad(
      namedNode(`${REPOSITORY_BASE}${repository}`),
      namedNode(RDF_TYPE),
      namedNode(PLAN_REPOSITORY),
    ),
  );
  return ok({
    quads: [...terms, ...roots, ...quads, ...fileFacts(quads, origins)],
    origins,
    words: wordsOf(context),
  });
}
