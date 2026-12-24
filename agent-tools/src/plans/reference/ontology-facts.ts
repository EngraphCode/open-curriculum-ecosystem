/**
 * The questions that a template asks of the ontology, and their answers.
 *
 * Each question is asked once, of the whole ontology. The words that an author types are not asked
 * for: they are read from the JSON-LD context. How the answers are joined into the entries of a
 * template is in `template-entries.ts`.
 *
 * @packageDocumentation
 */

import { openGraph, select, type GraphError, type Row } from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';

import type { JsonObject } from '../../core/json.js';
import { textOf } from '../answer-rows.js';
import { ruleName, type PlanningOntology } from '../build-graph.js';
import { PLAN, RULE_BASE } from '../vocabulary.js';
import { readListed, VALUES_QUESTION, type ListedValue } from './closed-lists.js';
import { readContext, type ContextError } from './context-words.js';

const PREFIXES = `
PREFIX plan: <${PLAN}>
PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX sh: <http://www.w3.org/ns/shacl#>
PREFIX skos: <http://www.w3.org/2004/02/skos/core#>
`;

const QUESTIONS = {
  /** Each tier, with its closed shape. */
  tiers: `SELECT ?tier ?note ?shape {
    ?tier rdfs:subClassOf plan:Plan .
    OPTIONAL { ?tier skos:scopeNote ?note }
    OPTIONAL { ?shape sh:targetClass ?tier ; sh:closed true }
  } ORDER BY ?tier`,
  /** What each closed shape allows, in the order of its list: a cell has as many before it as its place. */
  members: `SELECT ?shape ?term (COUNT(?before) AS ?at) {
    ?shape sh:closed true ; sh:ignoredProperties ?list .
    ?list rdf:rest* ?before . ?before rdf:rest* ?cell . ?cell rdf:first ?term
  } GROUP BY ?shape ?cell ?term ORDER BY ?shape ?at`,
  /** What is said of each term that a closed shape allows. */
  terms: `SELECT DISTINCT ?term ?definition ?example ?isList ?isSection {
    ?shape sh:ignoredProperties/rdf:rest*/rdf:first ?term .
    OPTIONAL { ?term skos:definition ?definition }
    OPTIONAL { ?term skos:example ?example }
    BIND(EXISTS { ?term rdfs:range rdf:List } AS ?isList)
    BIND(EXISTS { ?term rdfs:range plan:Section } AS ?isSection)
  }`,
  /** Each rule that is a shape, with its message. */
  rules: `SELECT DISTINCT ?rule ?message {
    ?rule ?says ?what . FILTER(STRSTARTS(STR(?rule), "${RULE_BASE}"))
    OPTIONAL { ?rule sh:message ?message }
  }`,
  /** The terms that a rule holds to one value, at any depth. What `sh:not` holds is left out. */
  single: `SELECT DISTINCT ?rule ?term {
    ?inner sh:path ?term ; sh:maxCount 1 .
    ?rule (sh:property|sh:node|sh:or|sh:xone|sh:and|rdf:rest|rdf:first)* ?inner
  }`,
  values: VALUES_QUESTION,
  /** The closed shape of what stands inside a field: of its value, or of each member of its list. */
  parts: `SELECT DISTINCT ?term ?shape {
    { ?shape sh:targetObjectsOf ?term }
    UNION { ?entry sh:targetSubjectsOf ?term ; sh:path ?path ; sh:property ?shape }
    ?shape sh:closed true
  }`,
  /** The terms that a rule asks for in the parts of one tier's plans, and refuses in those of every other. */
  tierBound: `SELECT DISTINCT ?tier ?term {
    ?rule sh:or ?branches .
    ?branches rdf:rest*/rdf:first ?asks , ?refuses .
    ?asks sh:property [ sh:path/rdf:rest/rdf:first rdf:type ; sh:hasValue ?tier ] ,
      [ sh:path ?term ; sh:minCount 1 ] .
    ?refuses sh:not [ sh:path/rdf:rest/rdf:first rdf:type ; sh:hasValue ?tier ] ;
      sh:property [ sh:path ?term ; sh:maxCount 0 ] .
    ?tier rdfs:subClassOf plan:Plan .
  }`,
  /** What is said more than once where a template has room for one. */
  doubled: `SELECT ?term (STRAFTER(STR(?says), "#") AS ?what) {
    VALUES ?says { skos:definition skos:example skos:scopeNote sh:message }
    ?term ?says ?text . FILTER(isIRI(?term))
  } GROUP BY ?term ?says HAVING(COUNT(DISTINCT ?text) > 1) ORDER BY ?term ?says`,
  /** What is said with no words: a template would print an empty line for it. */
  blank: String.raw`SELECT DISTINCT ?term (STRAFTER(STR(?says), "#") AS ?what) {
    VALUES ?says { skos:definition skos:example skos:scopeNote sh:message }
    ?term ?says ?text . FILTER(isIRI(?term) && !REGEX(STR(?text), "[^\\s]"))
  } ORDER BY ?term ?says`,
} as const;

type Question = keyof typeof QUESTIONS;

/** A tier, by its address. */
export interface TierFacts {
  readonly tier: string;
  readonly note: string | undefined;
  /** The address of its closed shape. */
  readonly shape: string | undefined;
}

/** What the ontology says of a term. */
interface TermFacts {
  readonly definition: string | undefined;
  readonly example: string | undefined;
  readonly isList: boolean;
  /** Whether it is a heading of the page, and not a field. */
  readonly isSection: boolean;
}

/** What the ontology says of a rule. */
export interface RuleFacts {
  readonly message: string | undefined;
  /** The addresses of the terms that it holds to one value. */
  readonly single: ReadonlySet<string>;
  /** Every value of a closed list that it allows, whichever term takes it. */
  readonly values: readonly ListedValue[];
}

/** The answers. Shapes and terms go by their addresses, and rules by their names. */
export interface OntologyFacts {
  /** The outermost words of the context. */
  readonly words: JsonObject;
  readonly tiers: readonly TierFacts[];
  /** The terms that each closed shape allows, in the order of its list. */
  readonly members: ReadonlyMap<string, readonly string[]>;
  readonly terms: ReadonlyMap<string, TermFacts>;
  readonly rules: ReadonlyMap<string, RuleFacts>;
  /** The closed shape of what stands inside a field, by the field. */
  readonly parts: ReadonlyMap<string, string>;
  /** The tiers whose parts alone may hold a term, by the term. One that is not here is bound to none. */
  readonly tierBound: ReadonlyMap<string, readonly string[]>;
}

/**
 * What a term or a rule says cannot be printed: it says it twice, and the order of the triples would
 * choose the words, or it says it with no words.
 */
interface AnswerError {
  readonly name: 'doubled-answer' | 'blank-answer';
  /** The term or the rule, such as `plan:title` or `work-plan-title`. */
  readonly term: string;
  readonly message: string;
}

/** Why the ontology gives no facts. */
export type FactsError = GraphError | ContextError | AnswerError;

/** The name of a term, such as `plan:title`, or of a rule. */
export function shortName(address: string): string {
  return address.startsWith(PLAN) ? `plan:${address.slice(PLAN.length)}` : ruleName(address);
}

function readDoubled(row: Row): AnswerError {
  const term = shortName(givenIn(row, 'term'));
  const message = `${term} has more than one ${givenIn(row, 'what')}.`;
  return { name: 'doubled-answer', term, message };
}

function readBlank(row: Row): AnswerError {
  const term = shortName(givenIn(row, 'term'));
  const message = `The ${givenIn(row, 'what')} of ${term} has no words.`;
  return { name: 'blank-answer', term, message };
}

/** The text of a column that every row of its question has. */
const givenIn = (row: Row, column: string): string => textOf(row, column) ?? '';

/** The second column of the rows, in their order, by the first. */
function groupsOf(
  rows: readonly Row[],
  first: string,
  second: string,
): ReadonlyMap<string, readonly string[]> {
  const groups = new Map<string, string[]>();
  for (const row of rows) {
    const key = givenIn(row, first);
    groups.set(key, [...(groups.get(key) ?? []), givenIn(row, second)]);
  }
  return groups;
}

function readTerm(row: Row): TermFacts {
  return {
    definition: textOf(row, 'definition'),
    example: textOf(row, 'example'),
    isList: textOf(row, 'isList') === 'true',
    isSection: textOf(row, 'isSection') === 'true',
  };
}

/** Turn the rows of every question into what each is looked up by. */
function readAnswers(rowsOf: (question: Question) => readonly Row[]): Omit<OntologyFacts, 'words'> {
  const single = groupsOf(rowsOf('single'), 'rule', 'term');
  const listed = rowsOf('values').map(readListed);
  return {
    tiers: rowsOf('tiers').map((row) => ({
      tier: givenIn(row, 'tier'),
      note: textOf(row, 'note'),
      shape: textOf(row, 'shape'),
    })),
    members: groupsOf(rowsOf('members'), 'shape', 'term'),
    terms: new Map(rowsOf('terms').map((row) => [givenIn(row, 'term'), readTerm(row)])),
    rules: new Map(
      rowsOf('rules').map((row) => {
        const rule = givenIn(row, 'rule');
        const facts = {
          message: textOf(row, 'message'),
          single: new Set(single.get(rule)),
          values: listed.filter((value) => value.rule === rule),
        };
        return [ruleName(rule), facts];
      }),
    ),
    parts: new Map(rowsOf('parts').map((row) => [givenIn(row, 'term'), givenIn(row, 'shape')])),
    tierBound: groupsOf(rowsOf('tierBound'), 'term', 'tier'),
  };
}

/**
 * Ask the ontology everything that its templates need.
 *
 * @returns the answers; or the error of the context, or of the first question that the engine cannot
 *   answer; or everything that is said twice or with no words
 */
export function askOntology({
  context,
  terms,
  shapes,
}: PlanningOntology): Result<OntologyFacts, readonly FactsError[]> {
  const words = readContext(context);
  if (!words.ok) {
    return err([words.error]);
  }
  const graph = openGraph([...terms, ...shapes]);
  if (!graph.ok) {
    return err([graph.error]);
  }
  const answers = new Map<Question, readonly Row[]>();
  for (const [question, query] of typeSafeEntries(QUESTIONS)) {
    const rows = select(graph.value, `${PREFIXES}${query}`, {});
    if (!rows.ok) {
      return err([rows.error]);
    }
    answers.set(question, rows.value);
  }
  const rowsOf = (question: Question): readonly Row[] => answers.get(question) ?? [];
  const wrong = [...rowsOf('doubled').map(readDoubled), ...rowsOf('blank').map(readBlank)];
  return wrong.length === 0 ? ok({ words: words.value, ...readAnswers(rowsOf) }) : err(wrong);
}
