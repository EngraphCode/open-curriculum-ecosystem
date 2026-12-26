/**
 * What the ontology says of itself, as statements that its own rules can ask for:
 * each rule, whether it is a shape or a query, every address that it names, all that the shapes say,
 * and a mark of the text of its files.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import { markOfText } from '@oaknational/graph-ingest/front-matter';
import type { RuleQuery } from '@oaknational/graph-validate';

import type { TextFile } from './file-system.js';
import { namedInQuery, namedInShapes } from './named-terms.js';
import { VERSION_FILE } from './read-ontology.js';
import { PLAN, PLANNING, RDF_TYPE, SHACL } from './vocabulary.js';

const IS_RULE = `${PLAN}Rule`;

/** The address of each shape that has an address and a message, and so is a rule. */
export function rulesInShapes(shapes: readonly Quad[]): ReadonlySet<string> {
  return new Set(
    shapes.flatMap(({ subject, predicate }) =>
      predicate.value === `${SHACL}message` && subject.termType === 'NamedNode'
        ? [subject.value]
        : [],
    ),
  );
}

/** Say of a rule, or of a shape that is a part of one, which addresses it names. */
const namesFacts = ([rule, named]: readonly [string, ReadonlySet<string>]): readonly Quad[] =>
  [...named].map((term) => quad(namedNode(rule), namedNode(`${PLAN}namesTerm`), namedNode(term)));

/**
 * Say of each rule that it is one, and what it names, and put what the shapes say beside it, their
 * closed lists included.
 *
 * @param others - the queries that are no rules: those of the answers and of the relations
 */
export function ruleFacts(
  shapes: readonly Quad[],
  ruleQueries: readonly RuleQuery[],
  others: readonly RuleQuery[],
): readonly Quad[] {
  const rules = [...rulesInShapes(shapes), ...ruleQueries.map(({ rule }) => rule)];
  return [
    ...rules.map((rule) => quad(namedNode(rule), namedNode(RDF_TYPE), namedNode(IS_RULE))),
    ...[...namedInShapes(shapes)].flatMap(namesFacts),
    ...[...ruleQueries, ...others].flatMap(({ rule, text }) =>
      namesFacts([rule, namedInQuery(text)]),
    ),
    ...shapes,
  ];
}

/** What says which version the files are, and is no part of what they say. */
export const VERSION = /(owl:versionIRI\s+<)[^>]*(>)/u;

/**
 * The mark of the text of the ontology's files, whose names are no part of it. Only the
 * version is left out, and only of its own file, so that nothing else can change unseen.
 */
export function ontologyMark(files: readonly TextFile[]): string {
  return markOfText(
    files
      .map(({ path, text }) => (path === VERSION_FILE ? text.replace(VERSION, '$1$2') : text))
      .join('\n'),
  );
}

export function markFact(files: readonly TextFile[]): Quad {
  return quad(namedNode(PLANNING), namedNode(`${PLAN}contentMark`), literal(ontologyMark(files)));
}
