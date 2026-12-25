/**
 * What the ontology says of itself, as statements that its own rules can ask for:
 * each rule, whether it is a shape or a query, and a mark of the text of its files.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import { markOfText } from '@oaknational/graph-ingest/front-matter';
import type { RuleQuery } from '@oaknational/graph-validate';

import type { TextFile } from './file-system.js';
import { DCTERMS_IDENTIFIER, PLAN, PLANNING, RDF_TYPE, RDFS_COMMENT, SHACL } from './vocabulary.js';

const IS_RULE = `${PLAN}Rule`;

/** What a shape says of itself, and not of the plans. */
const OF_ITSELF: ReadonlySet<string> = new Set([
  DCTERMS_IDENTIFIER,
  RDFS_COMMENT,
  `${SHACL}severity`,
]);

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

/** Say of each rule that it is one, and of each shape what it says of itself. */
export function ruleFacts(
  shapes: readonly Quad[],
  ruleQueries: readonly RuleQuery[],
): readonly Quad[] {
  const inShapes = rulesInShapes(shapes);
  const rules = [...inShapes, ...ruleQueries.map(({ rule }) => rule)];
  return [
    ...rules.map((rule) => quad(namedNode(rule), namedNode(RDF_TYPE), namedNode(IS_RULE))),
    ...shapes.filter(
      ({ subject, predicate }) => inShapes.has(subject.value) && OF_ITSELF.has(predicate.value),
    ),
  ];
}

/** The line that says which version the files are, and is no part of what they say. */
const VERSION_LINE = /^.*versionIRI.*$/gmu;

/** The mark of the text of the ontology's files, whose names are no part of it. */
export function ontologyMark(files: readonly TextFile[]): string {
  return markOfText(files.map(({ text }) => text.replaceAll(VERSION_LINE, '')).join('\n'));
}

export function markFact(files: readonly TextFile[]): Quad {
  return quad(namedNode(PLANNING), namedNode(`${PLAN}contentMark`), literal(ontologyMark(files)));
}
