/**
 * The relations that are derived from what the plans say, before the rules are run: a query for
 * each, over the terms that the ontology declares.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { Quad } from '@oaknational/graph-core/term';
import {
  derive,
  readyRelations,
  type DerivedRelation,
  type GraphError,
  type ReadyRelation,
  type RelationQuery,
  type Vocabulary,
} from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';

import { madeBy } from './derived-places.js';
import type { TextFile } from './file-system.js';
import { RELATIONS } from './read-ontology.js';
import { OWL_DATATYPE_PROPERTY, OWL_OBJECT_PROPERTY, PLAN, RDF_TYPE } from './vocabulary.js';

/**
 * What a relation may name: a term of the ontology only where the ontology says what it is, and an
 * address of another vocabulary only where the list of the borrowed terms has it.
 */
function vocabularyOf(terms: readonly Quad[]): Vocabulary {
  const types = terms.filter(({ predicate }) => predicate.value === RDF_TYPE);
  const ownOf = (type: string): ReadonlySet<string> =>
    new Set(
      types
        .filter(({ subject, object }) => object.value === type && subject.value.startsWith(PLAN))
        .map(({ subject }) => subject.value),
    );
  return {
    terms: new Set(types.map(({ subject }) => subject.value)),
    relations: ownOf(OWL_OBJECT_PROPERTY),
    texts: ownOf(OWL_DATATYPE_PROPERTY),
  };
}

/**
 * Refuse a relation that makes what a plan states by a word of its own: a rule could not tell the two
 * apart, and what the plan says would no longer be what its author wrote.
 */
function refuseStatable(
  relations: readonly ReadyRelation[],
  words: ReadonlyMap<string, string>,
): GraphError | undefined {
  for (const { name, makes } of relations) {
    for (const { predicate } of makes) {
      const word = words.get(predicate);
      if (word !== undefined) {
        return {
          name: 'bad-relation',
          message: `The relation ${name}: It makes ${predicate}, which a plan states as \`${word}\`. Declare a property that no plan has a word for, and make that.`,
        };
      }
    }
  }
  return undefined;
}

/** The files of the relations, among those that the version of the ontology is of. */
export const relationFiles = (versioned: readonly TextFile[]): readonly TextFile[] =>
  versioned.filter(({ path }) => path.startsWith(`${RELATIONS}/`));

const toQuery = ({ path, text }: TextFile): RelationQuery => ({
  name: posix.relative(RELATIONS, path),
  text,
});

/** Read one relation by itself. */
export function readRelation(
  file: TextFile,
  terms: readonly Quad[],
): Result<ReadyRelation, GraphError> {
  const { name, text } = toQuery(file);
  const ready = readyRelations([{ name, text }], vocabularyOf(terms));
  if (!ready.ok) {
    return ready;
  }
  const [relation] = ready.value;
  return relation === undefined
    ? err({ name: 'bad-relation', message: `${name} holds no relation.` })
    : ok(relation);
}

/**
 * Read the relations among the files that the version of the ontology is of.
 *
 * @param words - the word that a plan has for each property, by its address
 */
export function readRelations(
  versioned: readonly TextFile[],
  terms: readonly Quad[],
  words: ReadonlyMap<string, string>,
): Result<readonly ReadyRelation[], GraphError> {
  const queries = relationFiles(versioned).map(toQuery);
  const relations = readyRelations(queries, vocabularyOf(terms));
  if (!relations.ok) {
    return relations;
  }
  const refusal = refuseStatable(relations.value, words);
  return refusal === undefined ? relations : err(refusal);
}

/**
 * The statements that the relations make of a graph, which may not state one of theirs itself.
 *
 * @param onMain - what main held, which has what the relations made of it in its own graph
 */
export function deriveFrom(
  stated: readonly Quad[],
  onMain: readonly Quad[],
  relations: readonly ReadyRelation[],
): Result<readonly DerivedRelation[], GraphError> {
  const made = madeBy(relations);
  const own = stated.find(({ predicate }) => made.has(predicate.value));
  return own === undefined
    ? derive([...stated, ...onMain], relations)
    : err({
        name: 'bad-relation',
        message: `It is stated that "${own.subject.value} ${own.predicate.value} ${own.object.value}", and only a relation makes that property. Take the statement out, and state what the relation reads.`,
      });
}
