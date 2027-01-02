/**
 * Derives relations from a graph, before its rules are run.
 */

import { namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';

import { withGraph, withMore, type OpenGraph } from './open-graph.js';
import { readQuery } from './query-text.js';
import { refuseNamedGraph } from './refused-queries.js';
import { inOrder } from './relation-order.js';
import { RDF_TYPE, readRelationText, type RelationText } from './relation-text.js';
import { columnsOf, prepareSelect, runSelect, type Row } from './select.js';
import { isNode, isText } from './terms.js';
import type { GraphError } from './types.js';

/** A relation that is derived, as a SPARQL `CONSTRUCT` query. */
export interface RelationQuery {
  /** What an error calls it, such as the name of its file. */
  readonly name: string;
  readonly text: string;
}

/** The addresses that a relation may name. `rdf:type` is a word of RDF's own, and needs no place here. */
export interface Vocabulary {
  /** Each address that a relation may ask for. */
  readonly terms: ReadonlySet<string>;
  /** Each address that a relation may make whose value is a node. */
  readonly relations: ReadonlySet<string>;
  /** Each address that a relation may make whose value is a text or a number. One in both sets has a node. */
  readonly texts?: ReadonlySet<string>;
}

/** A relation that has been read, and is known to name nothing that is not declared. */
export interface ReadyRelation extends RelationText {
  readonly name: string;
  /** Of what it makes, each address whose value is a text or a number. The value of any other is a node. */
  readonly texts: ReadonlySet<string>;
  /** The names of the relations that make what it asks for. Each has to run before it. */
  readonly after: ReadonlySet<string>;
}

/** A relation that has been read by itself. */
type OneRelation = Omit<ReadyRelation, 'after'>;

/** Say which relation an error is about. */
function ofRelation(name: string, error: GraphError): GraphError {
  return { ...error, message: `The relation ${name}: ${error.message}`, relation: name };
}

/** Whether the value of what a relation makes is a node, by the vocabulary. */
const hasNode = (predicate: string, { relations }: Vocabulary): boolean =>
  predicate === RDF_TYPE || relations.has(predicate);

function refuseTerms(
  { makes, reads }: RelationText,
  vocabulary: Vocabulary,
): GraphError | undefined {
  const made = makes.find(
    ({ predicate }) => !hasNode(predicate, vocabulary) && vocabulary.texts?.has(predicate) !== true,
  );
  if (made !== undefined) {
    return {
      name: 'term-not-declared',
      message: `It makes ${made.predicate}, which the vocabulary declares neither as a property between two nodes nor as one that has a text. Declare it, or mend the name.`,
    };
  }
  const asked = [...reads].find(
    (address) => address !== RDF_TYPE && !vocabulary.terms.has(address),
  );
  return asked === undefined
    ? undefined
    : {
        name: 'term-not-declared',
        message: `It asks for ${asked}, which the vocabulary does not have, so it would find nothing. Declare it, or mend the name.`,
      };
}

function readyOne(
  { name, text }: RelationQuery,
  vocabulary: Vocabulary,
): Result<OneRelation, GraphError> {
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
  if (!columns.ok) {
    return columns;
  }
  const made = relation.value.makes.map(({ predicate }) => predicate);
  const texts = new Set(made.filter((predicate) => !hasNode(predicate, vocabulary)));
  return ok({ ...relation.value, name, texts });
}

/** Refuse a name that stands twice: what waits for both would be content with one of them. */
function refuseSameName(queries: readonly RelationQuery[]): GraphError | undefined {
  const names = queries.map(({ name }) => name);
  const twice = names.find((name, at) => names.indexOf(name) !== at);
  return twice === undefined
    ? undefined
    : ofRelation(twice, {
        name: 'relation-held-twice',
        message:
          'Another relation has this name too, so one that asks for what both make could run without one of them. Give each a name of its own.',
      });
}

/**
 * Read every relation, before any of them runs, and give them in the order to run them in: each after
 * all that make what it asks for. The order that they come in changes nothing of what they make.
 *
 * One is refused when it names an address that the vocabulary does not have, when it asks a graph with
 * a name, or when it is no `CONSTRUCT` of statements between two variables. So are some that ask for what each
 * other make, in a ring, one that asks for what it makes itself, and two with one name. What `select`
 * refuses in a query is refused here too, and a value such as the time is not to be had.
 */
export function readyRelations(
  queries: readonly RelationQuery[],
  vocabulary: Vocabulary,
): Result<readonly ReadyRelation[], GraphError> {
  const sameName = refuseSameName(queries);
  if (sameName !== undefined) {
    return err(sameName);
  }
  const ready: OneRelation[] = [];
  for (const query of queries) {
    const relation = readyOne(query, vocabulary);
    if (!relation.ok) {
      return err(ofRelation(query.name, relation.error));
    }
    ready.push(relation.value);
  }
  return inOrder(ready);
}

const TEXT = 'text or number';

/** The statements that a relation makes of one row, or what the row does not have. */
function statementsOf(row: Row, { makes, texts }: ReadyRelation): Result<readonly Quad[], string> {
  const statements: Quad[] = [];
  for (const { subject, predicate, object } of makes) {
    const [from, to] = [row.get(subject), row.get(object)];
    if (!isNode(from)) {
      return err(`node in ?${subject}`);
    }
    const [what, isRight] = texts.has(predicate) ? [TEXT, isText] : ['node', isNode];
    if (!isRight(to)) {
      return err(`${what} in ?${object}`);
    }
    statements.push(quad(from, namedNode(predicate), to));
  }
  return ok(statements);
}

function runRelation(
  graph: OpenGraph,
  relation: ReadyRelation,
): Result<readonly Quad[], GraphError> {
  const rows = runSelect(graph, relation.select);
  if (!rows.ok) {
    return rows;
  }
  const made: Quad[] = [];
  for (const row of rows.value) {
    const statements = statementsOf(row, relation);
    if (!statements.ok) {
      return err({
        name: 'bad-row',
        message: `An answer has no ${statements.error}, so a statement would be left out. Make the query give one in every answer.`,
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

/** Run a relation over the graph, and over what those that it waits for made of it. */
function runAfter(
  graph: OpenGraph,
  relation: ReadyRelation,
  made: readonly DerivedRelation[],
): Result<readonly Quad[], GraphError> {
  const missing = [...relation.after].find((maker) => !made.some(({ name }) => name === maker));
  if (missing !== undefined) {
    return err({
      name: 'relation-feeds-relation',
      message: `It asks for what the relation ${missing} makes, which did not run before it, so it would find too little. Hand over both, in the order that they were made ready in.`,
    });
  }
  const fed = made.filter(({ name }) => relation.after.has(name)).flatMap(({ quads }) => quads);
  return withMore(graph, fed, () => runRelation(graph, relation));
}

/**
 * The statements that each relation makes of a graph, in the order that {@link readyRelations} gave.
 *
 * Each relation is asked of the graph as it was handed over, with all that was made by those that make
 * what it asks for. It sees nothing that any other makes, so the order in which the relations were first
 * given changes nothing. One is refused where a relation that it waits for is not handed over before it.
 *
 * The error of a relation that fails has its name, in `relation`.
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
      const statements = runAfter(graph, relation, made);
      if (!statements.ok) {
        return err(ofRelation(relation.name, statements.error));
      }
      made.push({ name: relation.name, quads: statements.value });
    }
    return ok(made);
  });
}
