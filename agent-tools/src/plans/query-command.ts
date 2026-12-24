/**
 * One query over the plans of a case, for whoever writes it: its rows, and no judgement.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { literal, namedNode } from '@oaknational/graph-core/data-factory';
import { openGraph, select, type QueryValues } from '@oaknational/graph-validate';
import { err, mapErr, ok, type Result } from '@oaknational/result';

import { readCaseSet } from './all-cases.js';
import { buildGraph, readOntology, type PlanningGraph } from './build-graph.js';
import type { QueryAsked } from './case-flags.js';
import { toLoaderFaults } from './check-plans.js';
import {
  couldNotRun,
  type CommandInput,
  type CommandResult,
  type CouldNotRunError,
} from './command-result.js';
import { readOne } from './file-system.js';
import { layCase, readExpectation, type CaseGround, type LaidCase } from './lay-case.js';
import { printCheck, printRows } from './print.js';
import type { CaseFiles } from './read-case.js';
import { BASE_THEMES } from './read-cases.js';
import { readOntologyFiles } from './read-ontology.js';
import { XSD_DATE_TIME } from './vocabulary.js';

/** The base set, or the set of the one case that is laid over it. */
function layOne(
  files: CaseFiles | undefined,
  ground: CaseGround,
): Result<LaidCase, CouldNotRunError> {
  if (files === undefined) {
    return ok({ plans: ground.base, ontology: ground.ontology });
  }
  const expectation = readExpectation(files);
  const laid = expectation.ok ? layCase(files, expectation.value, ground) : expectation;
  return mapErr(laid, (cause) => ({ name: 'bad-case', message: cause.message, cause }));
}

async function readSet(
  input: CommandInput,
  ofCase: string | undefined,
): Promise<Result<LaidCase, CouldNotRunError>> {
  const set = await readCaseSet(input, ofCase === undefined ? [] : [ofCase]);
  if (!set.ok) {
    return set;
  }
  const files = await readOntologyFiles(input.cwd, input.fileSystem, [], BASE_THEMES);
  const ontology = files.ok ? readOntology(files.value) : files;
  if (!ontology.ok) {
    return ontology;
  }
  const { base, cases } = set.value;
  return cases.length > 1
    ? err({
        name: 'two-cases',
        message: `More than one case is called "${ofCase ?? ''}". Give the path of its folder.`,
      })
    : layOne(cases[0], { base, ontology: ontology.value });
}

/** The rows, or why there are none to give. */
function ask(graph: PlanningGraph, query: string, now: string | undefined): CommandResult {
  const values: QueryValues =
    now === undefined ? {} : { now: literal(now, namedNode(XSD_DATE_TIME)) };
  const open = openGraph(graph.quads);
  const rows = open.ok ? select(open.value, query, values) : err(open.error);
  return rows.ok
    ? { exitCode: 0, output: printRows(rows.value), errors: [] }
    : couldNotRun(rows.error);
}

/** Print the rows of one query over the base set, or over the set of one case. */
export async function runQuery(
  input: CommandInput,
  { file, ofCase, now }: QueryAsked,
): Promise<CommandResult> {
  const at = path.resolve(input.cwd, file);
  const query = await readOne(input.fileSystem, path.dirname(at), path.basename(at));
  if (!query.ok) {
    return couldNotRun(query.error);
  }
  const set = await readSet(input, ofCase);
  if (!set.ok) {
    return couldNotRun(set.error);
  }
  const graph = await buildGraph(set.value.plans, set.value.ontology);
  if (graph.ok) {
    return ask(graph.value, query.value.text, now);
  }
  const faults = toLoaderFaults(graph.error);
  return faults.ok
    ? { exitCode: 1, output: [], errors: printCheck({ rulesRan: false, faults: faults.value }) }
    : couldNotRun(faults.error);
}
