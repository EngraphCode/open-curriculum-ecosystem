/**
 * The relations that are derived from what the plans say, before the rules are run: a query for
 * each, over the terms that the ontology declares.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { Quad } from '@oaknational/graph-core/term';
import {
  readyRelations,
  type GraphError,
  type ReadyRelation,
  type Vocabulary,
} from '@oaknational/graph-validate';
import type { Result } from '@oaknational/result';

import type { TextFile } from './file-system.js';
import { RELATIONS } from './read-ontology.js';
import { OWL_OBJECT_PROPERTY, PLAN, RDF_TYPE } from './vocabulary.js';

/**
 * What a relation may name: a term of the ontology only where the ontology says what it is, and an
 * address of another vocabulary only where the ontology itself uses it.
 */
function vocabularyOf(terms: readonly Quad[]): Vocabulary {
  const types = terms.filter(({ predicate }) => predicate.value === RDF_TYPE);
  const used = terms.flatMap(({ subject, predicate, object }) =>
    [subject, predicate, object].map(({ value }) => value),
  );
  return {
    terms: new Set([
      ...types.map(({ subject }) => subject.value),
      ...used.filter((address) => !address.startsWith(PLAN)),
    ]),
    relations: new Set(
      types
        .filter(
          ({ subject, object }) =>
            object.value === OWL_OBJECT_PROPERTY && subject.value.startsWith(PLAN),
        )
        .map(({ subject }) => subject.value),
    ),
  };
}

/** Read the relations among the files that the version of the ontology is of. */
export function readRelations(
  versioned: readonly TextFile[],
  terms: readonly Quad[],
): Result<readonly ReadyRelation[], GraphError> {
  const queries = versioned
    .filter(({ path }) => path.startsWith(`${RELATIONS}/`))
    .map(({ path, text }) => ({ name: posix.relative(RELATIONS, path), text }));
  return readyRelations(queries, vocabularyOf(terms));
}
