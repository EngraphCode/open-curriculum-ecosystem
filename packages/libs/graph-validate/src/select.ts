/**
 * Answers questions of a graph.
 */

import { err, ok, type Result } from '@oaknational/result';
import { Store } from 'oxigraph';

import { engineFailure } from './engine-failure.js';
import { OpenGraph } from './open-graph.js';
import { asksService, isOtherForm, readQuery, type QueryPart } from './query-text.js';
import { fromEngineTerm, type PlainTerm } from './terms.js';
import type { GraphError } from './types.js';
import { namesOfValues, putValues, refuseUnused, type QueryValues } from './values.js';

/**
 * One answer to a query: the value of each column, by the column's name. A
 * column with no value in this answer is not in the row.
 *
 * A number or a time may come back in another spelling than the data has,
 * since the engine holds the value and not its spelling: `"01"^^xsd:integer`
 * comes back as `"1"^^xsd:integer`.
 */
export type Row = ReadonlyMap<string, PlainTerm>;

const OTHER_FORM: GraphError = {
  name: 'not-a-select',
  message: 'The query is not a SELECT, so it gives no rows.',
};

/** Read a query, and refuse one that asks another server or is no `SELECT`. */
function readSelect(query: string): Result<readonly QueryPart[], GraphError> {
  const parts = readQuery(query);
  if (asksService(parts)) {
    return err({
      name: 'service-refused',
      message:
        'The query asks another server, by SERVICE. A query here reads the graph it is given and nothing else. If it asks none, put a space after each "less than" sign, and a full stop between a name such as service:a and a group.',
    });
  }
  return isOtherForm(parts) ? err(OTHER_FORM) : ok(parts);
}

function toRow(answer: ReadonlyMap<string, Parameters<typeof fromEngineTerm>[0]>): Row | undefined {
  const row = new Map<string, PlainTerm>();
  for (const [column, term] of answer) {
    const value = fromEngineTerm(term);
    if (value === undefined) {
      return undefined;
    }
    row.set(column, value);
  }
  return row;
}

/** Read a query and put its values in. */
export function prepareSelect(query: string, values: QueryValues): Result<string, GraphError> {
  const parts = readSelect(query);
  return parts.ok ? putValues(parts.value, values) : parts;
}

/**
 * The names of a query's columns, each with its `?`, before it runs.
 *
 * The engine names them only in the heading of a table, so the query is put to
 * a graph with nothing in it.
 */
export function columnsOf(query: string): Result<readonly string[], GraphError> {
  try {
    const table = new Store().query(query, { results_format: 'tsv' });
    return typeof table === 'string'
      ? ok(table.split('\n', 1).join('').split('\t'))
      : err(OTHER_FORM);
  } catch (error) {
    return err(engineFailure(error, 'The query could not be read'));
  }
}

/** Run a query that has been prepared. */
export function runSelect(graph: OpenGraph, query: string): Result<readonly Row[], GraphError> {
  try {
    const answers = OpenGraph.storeOf(graph).query(query);
    if (!Array.isArray(answers)) {
      return err(OTHER_FORM);
    }
    const rows: Row[] = [];
    for (const answer of answers) {
      const row = answer instanceof Map ? toRow(answer) : undefined;
      if (row === undefined) {
        return err({
          name: 'bad-row',
          message: 'The query gives a triple as the value of a column.',
        });
      }
      rows.push(row);
    }
    return ok(rows);
  } catch (error) {
    return err(engineFailure(error, 'The query could not be run'));
  }
}

/**
 * Run a SPARQL `SELECT` over a graph, and return its rows.
 *
 * A value is written in the query as an address, `<urn:value:now>`, wherever a
 * term may stand, and is given by its name, `now`. A query that asks another
 * server is refused before it runs.
 *
 * @example
 * ```typescript
 * const late = select(
 *   graph,
 *   'SELECT ?plan { ?plan <https://example.org/due> ?due FILTER(?due < <urn:value:now>) }',
 *   { now },
 * );
 * ```
 */
export function select(
  graph: OpenGraph,
  query: string,
  values: QueryValues,
): Result<readonly Row[], GraphError> {
  const parts = readSelect(query);
  if (!parts.ok) {
    return parts;
  }
  const unused = refuseUnused(values, namesOfValues(parts.value));
  if (unused !== undefined) {
    return err(unused);
  }
  const prepared = putValues(parts.value, values);
  return prepared.ok ? runSelect(graph, prepared.value) : prepared;
}
