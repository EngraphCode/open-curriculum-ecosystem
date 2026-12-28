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
import { LIST_NAMES, linesOfLists, listOf, type ListLines, type ListName } from './own-lists.js';
import type { ListContext, ReadRegisters } from './plan-line.js';
import { ONTOLOGY_FOLDER, QUERY_ENDING } from './read-ontology.js';
import { wayUpOf } from './way-up.js';

/** Where the answer queries are, from the repository's root. */
const ANSWERS_FOLDER = `${ONTOLOGY_FOLDER}/queries/answers`;

/** Each query whose rows are joined with those of another, or counted, by the name of its file. */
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

/** What each plan says, which is asked only for the way up from one of them. */
const WAY_UP = 'way-up';

/** The text of each answer query, by the name of its file. */
export type AnswerQueries = ReadonlyMap<string, string>;

const queriesOf = (lists: readonly ListName[]): readonly string[] =>
  lists.map((name) => listOf(name).query);

const ALL_NAMES: readonly string[] = [...QUERY_NAMES, WAY_UP, ...queriesOf(LIST_NAMES)];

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
    ...ALL_NAMES.map((name) => `${name}${QUERY_ENDING}`),
  ]);
  const stray = entries.value.find(({ name }) => !known.has(name));
  if (stray !== undefined) {
    const message = `${stray.name} is no answer query that the command asks, in ${folder}. Take it out, or have the command ask it.`;
    return err({ name: 'stray-file', message });
  }
  const queries = new Map<string, string>();
  for (const name of ALL_NAMES) {
    const file = await readOne(fileSystem, folder, `${name}${QUERY_ENDING}`);
    if (!file.ok) {
      return file;
    }
    queries.set(name, file.value.text);
  }
  return ok(queries);
}

type RowsOfQueries = ReadonlyMap<string, readonly Row[]>;

function askEach(
  graph: OpenGraph,
  queries: AnswerQueries,
): Result<RowsOfQueries, CouldNotRunError> {
  const rows = new Map<string, readonly Row[]>();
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

/** Ask the answer queries of these names of the plans of one run. */
function ask(
  graph: PlanningGraph,
  queries: AnswerQueries,
  names: readonly string[],
): Result<RowsOfQueries, CouldNotRunError> {
  const wanted = new Map([...queries].filter(([name]) => names.includes(name)));
  const asked = new Map([...wanted].map(([name, text]) => [`${name}.rq`, text]));
  const known = refuseUnknownGraphs(asked, graph.stated);
  return known.ok ? withGraph(dataOf(graph), (open) => askEach(open, wanted)) : known;
}

const UNDER_ERRORS: readonly QueryName[] = [
  'requests',
  'requests-not-looked-up',
  'without-an-agreement',
];

const underErrorRows = (rows: RowsOfQueries): Record<keyof AnswersUnderErrors, readonly Row[]> => ({
  requests: rows.get('requests') ?? [],
  requestsNotLookedUp: rows.get('requests-not-looked-up') ?? [],
  withoutAgreement: rows.get('without-an-agreement') ?? [],
});

/** The answers, and the lines of each list of its own that was asked for. */
export interface WithLists<TAnswers> {
  readonly answers: TAnswers;
  readonly lists: ListLines;
}

/** Put the lists beside the answers that were read from the same rows. */
function withLists<TAnswers>(
  answers: Result<TAnswers, CouldNotRunError>,
  names: readonly ListName[],
  rows: RowsOfQueries,
  origins: PlanningGraph['origins'],
  context: ListContext,
): Result<WithLists<TAnswers>, CouldNotRunError> {
  if (!answers.ok) {
    return answers;
  }
  const lists = linesOfLists(names, (query) => rows.get(query) ?? [], origins, context);
  return lists.ok ? ok({ answers: answers.value, lists: lists.value }) : lists;
}

/** The registers of a run that names no repository's lists. */
const NONE_READ: ReadRegisters = { registers: [], withoutRegister: [], leftOut: [] };

/** Ask only what is known also where a plan breaks a rule: the requests, and the upkeep with no agreement of its own. */
export function askUnderErrors(
  graph: PlanningGraph,
  queries: AnswerQueries,
  lists: readonly ListName[],
  registers: ReadRegisters = NONE_READ,
): Result<WithLists<AnswersUnderErrors>, CouldNotRunError> {
  const known = lists.filter((name) => listOf(name).isKnownUnderErrors);
  const rows = ask(graph, queries, [...UNDER_ERRORS, ...queriesOf(known)]);
  if (!rows.ok) {
    return rows;
  }
  const answers = readUnderErrors(underErrorRows(rows.value), graph.origins);
  return withLists(answers, known, rows.value, graph.origins, {
    ...registers,
    isUnderErrors: true,
  });
}

/** Ask every answer query of the plans of one run, with those of these lists, and join what they say. */
export function askAnswers(
  graph: PlanningGraph,
  queries: AnswerQueries,
  lists: readonly ListName[],
  registers: ReadRegisters = NONE_READ,
): Result<WithLists<Answers>, CouldNotRunError> {
  const rows = ask(graph, queries, [...QUERY_NAMES, ...queriesOf(lists)]);
  if (!rows.ok) {
    return rows;
  }
  const rowsOf = (name: QueryName): readonly Row[] => rows.value.get(name) ?? [];
  const answers = answersOf(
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
  return withLists(answers, lists, rows.value, graph.origins, {
    ...registers,
    isUnderErrors: false,
  });
}

/** Ask for the way up from the plan whose file ends so, in lines. */
export function askWayUp(
  graph: PlanningGraph,
  queries: AnswerQueries,
  end: string,
): Result<readonly string[], CouldNotRunError> {
  const rows = ask(graph, queries, ['map', WAY_UP]);
  return rows.ok
    ? wayUpOf(
        end,
        { map: rows.value.get('map') ?? [], said: rows.value.get(WAY_UP) ?? [] },
        graph.origins,
      )
    : rows;
}
