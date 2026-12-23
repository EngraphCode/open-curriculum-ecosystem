/**
 * The answer queries: read from the ontology, and asked of the plans of one run.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { literal, namedNode } from '@oaknational/graph-core/data-factory';
import { openGraph, select, type Row } from '@oaknational/graph-validate';
import { ok, type Result } from '@oaknational/result';

import { answersOf, type Answers } from './answers.js';
import type { PlanningGraph } from './build-graph.js';
import type { CouldNotRunError } from './command-result.js';
import { readOne, type PlanFileSystem, type ReadError } from './file-system.js';
import { ONTOLOGY_FOLDER } from './read-ontology.js';
import { XSD_DATE_TIME } from './vocabulary.js';

/** Where the answer queries are, from the repository's root. */
const ANSWERS_FOLDER = `${ONTOLOGY_FOLDER}/queries/answers`;

/** Each query by the name of its file. `acting` alone asks for the time. */
const QUERY_NAMES = [
  'candidates',
  'blocked-missing',
  'blocked-ordering',
  'blocked-pull-request',
  'blocked-conflict',
  'live-plans',
  'acting',
  'serves',
] as const;

type QueryName = (typeof QUERY_NAMES)[number];

/** The text of each answer query. */
export type AnswerQueries = ReadonlyMap<QueryName, string>;

/** Read the answer queries of the repository at `cwd`. Each has to be there. */
export async function readAnswerQueries(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<AnswerQueries, ReadError>> {
  const queries = new Map<QueryName, string>();
  for (const name of QUERY_NAMES) {
    const file = await readOne(fileSystem, path.join(cwd, ANSWERS_FOLDER), `${name}.rq`);
    if (!file.ok) {
      return file;
    }
    queries.set(name, file.value.text);
  }
  return ok(queries);
}

/** Ask every answer query of the plans of one run, and join what they say. */
export function askAnswers(
  { quads, origins }: PlanningGraph,
  queries: AnswerQueries,
  now: string,
): Result<Answers, CouldNotRunError> {
  const graph = openGraph(quads);
  if (!graph.ok) {
    return graph;
  }
  const time = { now: literal(now, namedNode(XSD_DATE_TIME)) };
  const rows = new Map<QueryName, readonly Row[]>();
  for (const [name, query] of queries) {
    const found = select(graph.value, query, name === 'acting' ? time : {});
    if (!found.ok) {
      const { name: error, message } = found.error;
      return { ok: false, error: { name: error, message: `${name}.rq: ${message}` } };
    }
    rows.set(name, found.value);
  }
  const rowsOf = (name: QueryName): readonly Row[] => rows.get(name) ?? [];
  return answersOf(
    {
      candidates: rowsOf('candidates'),
      blocked: QUERY_NAMES.filter((name) => name.startsWith('blocked-')).flatMap(rowsOf),
      livePlans: rowsOf('live-plans'),
      acting: rowsOf('acting'),
      serves: rowsOf('serves'),
    },
    origins,
  );
}
