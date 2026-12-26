/**
 * The answer queries: read from the ontology, and asked of the plans of one run.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { select, withGraph, type OpenGraph, type Row } from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';

import { answersOf, readUnderErrors, type Answers, type AnswersUnderErrors } from './answers.js';
import type { PlanningGraph } from './build-graph.js';
import { dataOf } from './main-facts.js';
import type { CouldNotRunError } from './command-result.js';
import {
  LEFT_BY_MACOS,
  readFolder,
  readOne,
  type PlanFileSystem,
  type ReadError,
} from './file-system.js';
import { refuseUnknownGraphs } from './named-graphs.js';
import { ONTOLOGY_FOLDER, QUERY_ENDING } from './read-ontology.js';

/** Where the answer queries are, from the repository's root. */
const ANSWERS_FOLDER = `${ONTOLOGY_FOLDER}/queries/answers`;

/** Each query by the name of its file. */
const QUERY_NAMES = [
  'requests',
  'requests-not-looked-up',
  'candidates',
  'blocked',
  'live-plans',
  'idle',
  'yielded',
  'unwritten-proofs',
  'without-an-agreement',
  'map',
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
  const known: ReadonlySet<string> = new Set([
    LEFT_BY_MACOS,
    ...QUERY_NAMES.map((name) => `${name}${QUERY_ENDING}`),
  ]);
  const stray = entries.value.find(({ name }) => !known.has(name));
  if (stray !== undefined) {
    const message = `${stray.name} is no answer query that the command asks, in ${folder}. Take it out, or have the command ask it.`;
    return err({ name: 'stray-file', message });
  }
  const queries = new Map<QueryName, string>();
  for (const name of QUERY_NAMES) {
    const file = await readOne(fileSystem, folder, `${name}${QUERY_ENDING}`);
    if (!file.ok) {
      return file;
    }
    queries.set(name, file.value.text);
  }
  return ok(queries);
}

type RowsOfQueries = ReadonlyMap<QueryName, readonly Row[]>;

function askEach(
  graph: OpenGraph,
  queries: AnswerQueries,
): Result<RowsOfQueries, CouldNotRunError> {
  const rows = new Map<QueryName, readonly Row[]>();
  for (const [name, query] of queries) {
    const found = select(graph, query, {});
    if (!found.ok) {
      const { name: error, message } = found.error;
      return err({ name: error, message: `${name}.rq: ${message}`, cause: found.error });
    }
    rows.set(name, found.value);
  }
  return ok(rows);
}

/** Ask these answer queries of the plans of one run. */
function ask(
  graph: PlanningGraph,
  queries: AnswerQueries,
): Result<RowsOfQueries, CouldNotRunError> {
  const asked = new Map([...queries].map(([name, text]) => [`${name}.rq`, text]));
  const known = refuseUnknownGraphs(asked, graph.stated);
  return known.ok ? withGraph(dataOf(graph), (open) => askEach(open, queries)) : known;
}

const UNDER_ERRORS: ReadonlySet<QueryName> = new Set([
  'requests',
  'requests-not-looked-up',
  'without-an-agreement',
]);

const underErrorRows = (rows: RowsOfQueries): Record<keyof AnswersUnderErrors, readonly Row[]> => ({
  requests: rows.get('requests') ?? [],
  requestsNotLookedUp: rows.get('requests-not-looked-up') ?? [],
  withoutAgreement: rows.get('without-an-agreement') ?? [],
});

/** Ask only what is known also where a plan breaks a rule: the requests, and the upkeep with no agreement of its own. */
export function askUnderErrors(
  graph: PlanningGraph,
  queries: AnswerQueries,
): Result<AnswersUnderErrors, CouldNotRunError> {
  const rows = ask(graph, new Map([...queries].filter(([name]) => UNDER_ERRORS.has(name))));
  return rows.ok ? readUnderErrors(underErrorRows(rows.value), graph.origins) : rows;
}

/** Ask every answer query of the plans of one run, and join what they say. */
export function askAnswers(
  graph: PlanningGraph,
  queries: AnswerQueries,
): Result<Answers, CouldNotRunError> {
  const rows = ask(graph, queries);
  if (!rows.ok) {
    return rows;
  }
  const rowsOf = (name: QueryName): readonly Row[] => rows.value.get(name) ?? [];
  return answersOf(
    {
      ...underErrorRows(rows.value),
      candidates: rowsOf('candidates'),
      blocked: rowsOf('blocked'),
      livePlans: rowsOf('live-plans'),
      idle: rowsOf('idle'),
      yielded: rowsOf('yielded'),
      unwrittenProofs: rowsOf('unwritten-proofs'),
      map: rowsOf('map'),
    },
    graph.origins,
  );
}
