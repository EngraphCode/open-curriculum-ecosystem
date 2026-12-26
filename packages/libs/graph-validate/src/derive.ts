/**
 * Derives relations from a graph, before its rules are run.
 */

import { namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';

import { withGraph, type OpenGraph } from './open-graph.js';
import { readQuery } from './query-text.js';
import { refuseNamedGraph } from './refused-queries.js';
import { readRelationText, type RelationText } from './relation-text.js';
import { columnsOf, prepareSelect, runSelect, type Row } from './select.js';
import type { GraphError } from './types.js';

/** A relation that is derived, as a SPARQL `CONSTRUCT` query. */
export interface RelationQuery {
  /** What an error calls it, such as the name of its file. */
  readonly name: string;
  readonly text: string;
}

/** The addresses that a relation may name. */
export interface Vocabulary {
  /** Each address that a relation may ask for. */
  readonly terms: ReadonlySet<string>;
  /** Each address that a relation may make: a property whose value is a node. */
  readonly relations: ReadonlySet<string>;
}

/** A relation that has been read, and is known to name nothing that is not declared. */
export interface ReadyRelation extends RelationText {
  readonly name: string;
}

/** Say which relation an error is about. */
function ofRelation(name: string, error: GraphError): GraphError {
  return { ...error, message: `The relation ${name}: ${error.message}` };
}

function refuseTerms(
  { makes, reads }: RelationText,
  { terms, relations }: Vocabulary,
): GraphError | undefined {
  const made = makes.find(({ predicate }) => !relations.has(predicate));
  if (made !== undefined) {
    return {
      name: 'term-not-declared',
      message: `It makes ${made.predicate}, which the vocabulary does not declare as a property between two nodes. Declare it, or mend the name.`,
    };
  }
  const asked = [...reads].find((address) => !terms.has(address));
  return asked === undefined
    ? undefined
    : {
        name: 'term-not-declared',
        message: `It asks for ${asked}, which the vocabulary does not have, so it would find nothing. Declare it, or mend the name.`,
      };
}

function readyOne(text: string, vocabulary: Vocabulary): Result<RelationText, GraphError> {
  const relation = readRelationText(text);
  if (!relation.ok) {
    return relation;
  }
  const query = prepareSelect(relation.value.select, {});
  if (!query.ok) {
    return query;
  }
  const refusal = refuseNamedGraph(readQuery(text)) ?? refuseTerms(relation.value, vocabulary);
  if (refusal !== undefined) {
    return err(refusal);
  }
  const columns = columnsOf(query.value);
  return columns.ok ? relation : columns;
}

/** Refuse a relation that asks for what one of them makes, itself among them. */
function refuseFeeding(relations: readonly ReadyRelation[]): GraphError | undefined {
  for (const { name, reads } of relations) {
    for (const { name: maker, makes } of relations) {
      const fed = makes.find(({ predicate }) => reads.has(predicate));
      if (fed !== undefined) {
        const who = maker === name ? 'it makes itself' : `the relation ${maker} makes`;
        return {
          name: 'relation-feeds-relation',
          message: `The relation ${name} asks for ${fed.predicate}, which ${who}. Every relation is asked of the graph as it stands before any of them, so this would find nothing. Ask for what ${fed.predicate} is made from.`,
        };
      }
    }
  }
  return undefined;
}

/**
 * Read every relation, before any of them runs.
 *
 * One is refused when it names an address that the vocabulary does not have, when it
 * asks for what a relation makes, when it asks a graph with a name, or when it is no `CONSTRUCT` of statements between
 * two variables. What `select` refuses in a query is refused here too, and a value
 * such as the time is not to be had.
 */
export function readyRelations(
  queries: readonly RelationQuery[],
  vocabulary: Vocabulary,
): Result<readonly ReadyRelation[], GraphError> {
  const ready: ReadyRelation[] = [];
  for (const { name, text } of queries) {
    const relation = readyOne(text, vocabulary);
    if (!relation.ok) {
      return err(ofRelation(name, relation.error));
    }
    ready.push({ name, ...relation.value });
  }
  const refusal = refuseFeeding(ready);
  return refusal === undefined ? ok(ready) : err(refusal);
}

/** The statements that a relation makes of one row, or the variable that holds no node. */
function statementsOf(row: Row, makes: RelationText['makes']): Result<readonly Quad[], string> {
  const statements: Quad[] = [];
  for (const { subject, predicate, object } of makes) {
    const [from, to] = [row.get(subject), row.get(object)];
    if (from === undefined || from.termType === 'Literal') {
      return err(subject);
    }
    if (to === undefined || to.termType === 'Literal') {
      return err(object);
    }
    statements.push(quad(from, namedNode(predicate), to));
  }
  return ok(statements);
}

function runRelation(
  graph: OpenGraph,
  { makes, select }: ReadyRelation,
): Result<readonly Quad[], GraphError> {
  const rows = runSelect(graph, select);
  if (!rows.ok) {
    return rows;
  }
  const made: Quad[] = [];
  for (const row of rows.value) {
    const statements = statementsOf(row, makes);
    if (!statements.ok) {
      return err({
        name: 'bad-row',
        message: `An answer has no node in ?${statements.error}, so a statement would be left out. Make the query give one in every answer.`,
      });
    }
    made.push(...statements.value);
  }
  return ok(made);
}

/** What one relation makes of a graph. */
export interface DerivedRelation {
  readonly name: string;
  /** Its statements, without the graph's own. */
  readonly quads: readonly Quad[];
}

/**
 * The statements that each relation makes of a graph, in the order of the relations.
 *
 * Each relation is asked of the graph as it was handed over, and none sees what another
 * makes, so their order changes nothing.
 */
export function derive(
  data: readonly Quad[],
  relations: readonly ReadyRelation[],
): Result<readonly DerivedRelation[], GraphError> {
  if (relations.length === 0) {
    return ok([]);
  }
  return withGraph(data, (graph) => {
    const made: DerivedRelation[] = [];
    for (const relation of relations) {
      const statements = runRelation(graph, relation);
      if (!statements.ok) {
        return err(ofRelation(relation.name, statements.error));
      }
      made.push({ name: relation.name, quads: statements.value });
    }
    return ok(made);
  });
}
