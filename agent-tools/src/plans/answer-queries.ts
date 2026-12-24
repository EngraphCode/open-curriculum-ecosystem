/**
 * The answer queries: read from the ontology, and asked of the plans of one run.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { literal, namedNode } from '@oaknational/graph-core/data-factory';
import { openGraph, select, type Row } from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';

import { answersOf, type Answers } from './answers.js';
import type { PlanningGraph } from './build-graph.js';
import type { CouldNotRunError } from './command-result.js';
import { readFolder, readOne, type PlanFileSystem, type ReadError } from './file-system.js';
import { judgeFiles } from './read-case.js';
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
  'taken',
  'acting',
  'serves',
] as const;

type QueryName = (typeof QUERY_NAMES)[number];

/** The text of each answer query. */
export type AnswerQueries = ReadonlyMap<QueryName, string>;

/**
 * Read the answer queries of the repository at `cwd`. Each has to be there, and no other file,
 * since nobody would ask it.
 */
export async function readAnswerQueries(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<AnswerQueries, ReadError>> {
  const folder = path.join(cwd, ANSWERS_FOLDER);
  const entries = await readFolder(fileSystem, folder);
  if (!entries.ok) {
    return entries;
  }
  const judged = judgeFiles(
    entries.value,
    QUERY_NAMES.map((name) => `${name}.rq`),
    `is no answer query that the command asks, in ${folder}. Take it out, or have the command ask it.`,
  );
  if (!judged.ok) {
    return judged;
  }
  const queries = new Map<QueryName, string>();
  for (const name of QUERY_NAMES) {
    const file = await readOne(fileSystem, folder, `${name}.rq`);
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
      return err({ name: error, message: `${name}.rq: ${message}`, cause: found.error });
    }
    rows.set(name, found.value);
  }
  const rowsOf = (name: QueryName): readonly Row[] => rows.get(name) ?? [];
  return answersOf(
    {
      candidates: rowsOf('candidates'),
      blocked: QUERY_NAMES.filter((name) => name.startsWith('blocked-')).flatMap(rowsOf),
      livePlans: rowsOf('live-plans'),
      taken: rowsOf('taken'),
      acting: rowsOf('acting'),
      serves: rowsOf('serves'),
    },
    origins,
  );
}
