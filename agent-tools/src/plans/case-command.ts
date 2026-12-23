/**
 * The run of the cases, as `planning-ontology:check` starts it: every rule of the
 * planning ontology against the plans that were written to break it.
 *
 * @packageDocumentation
 */

import { err, map, ok, type Result } from '@oaknational/result';

import { readCaseSet } from './all-cases.js';
import { readAnswerQueries } from './answer-queries.js';
import { hasRules, readOntology, ruleNames, type PlanningOntology } from './build-graph.js';
import { NAME, readCaseFlags, USAGE } from './case-flags.js';
import {
  couldNotRun,
  noRuleIn,
  wronglyCalled,
  type CommandInput,
  type CommandResult,
  type CouldNotRunError,
} from './command-result.js';
import { judgeList } from './lists.js';
import { onOneLine } from './print.js';
import { expectsAnswer } from './prints.js';
import { runQuery } from './query-command.js';
import type { CaseFiles } from './read-case.js';
import { BASE_THEMES } from './read-cases.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from './read-ontology.js';
import { runCases, type CaseResult, type CaseRun } from './run-cases.js';

const asItem = (mismatch: string): string => onOneLine(`    - ${mismatch}`);

function report(
  results: readonly CaseResult[],
  missed: readonly string[],
  lists: readonly string[],
): CommandResult {
  const wrong = results.filter(({ mismatches }) => mismatches.length > 0);
  const all = String(results.length);
  if (wrong.length === 0 && missed.length === 0) {
    const held = lists.length === 0 ? 'no list' : lists.join(' and ');
    const said = `${NAME}: OK (${all} case(s) as expected). Held to ${held}.`;
    return { exitCode: 0, output: [said], errors: [] };
  }
  const errors = [
    `${NAME}: ${String(wrong.length)} of ${all} case(s) not as expected:`,
    ...wrong.flatMap(({ name, mismatches }) => [onOneLine(`  ${name}`), ...mismatches.map(asItem)]),
    ...(missed.length === 0 ? [] : [`${NAME}: not as ${lists.join(' and ')} ask:`]),
    ...missed.map((sentence) => onOneLine(`  - ${sentence}`)),
  ];
  return { exitCode: 1, output: [], errors };
}

/** Read the ontology with its rules. To be asked for no rule is right, and to find none is not. */
async function readRules(
  { cwd, fileSystem }: CommandInput,
  ruleFiles: readonly string[] | undefined,
): Promise<Result<PlanningOntology, CouldNotRunError>> {
  const files = await readOntologyFiles(cwd, fileSystem, ruleFiles, BASE_THEMES);
  const ontology = files.ok ? readOntology(files.value) : files;
  const isNoneAsked = ruleFiles?.length === 0;
  return ontology.ok && !isNoneAsked && !hasRules(ontology.value)
    ? err(noRuleIn(ruleFiles?.join(', ') ?? ONTOLOGY_FOLDER))
    : ontology;
}

/** What every case of a run is held to: the rules, and the answer queries where a print needs them. */
type Asks = Pick<CaseRun, 'ontology' | 'answerQueries'>;

async function readAsks(
  input: CommandInput,
  cases: readonly CaseFiles[],
  ruleFiles: readonly string[] | undefined,
): Promise<Result<Asks, CouldNotRunError>> {
  const ontology = await readRules(input, ruleFiles);
  if (!ontology.ok) {
    return ontology;
  }
  if (!cases.some(({ prints = [] }) => expectsAnswer(prints))) {
    return ok({ ontology: ontology.value });
  }
  const queries = await readAnswerQueries(input.cwd, input.fileSystem);
  return map(queries, (answerQueries) => ({ ontology: ontology.value, answerQueries }));
}

async function run(
  input: CommandInput,
  asked: readonly string[] | undefined,
  ruleFiles: readonly string[] | undefined,
): Promise<CommandResult> {
  const set = await readCaseSet(input, asked);
  if (!set.ok) {
    return couldNotRun(set.error);
  }
  const { held, ...cases } = set.value;
  const asks = await readAsks(input, cases.cases, ruleFiles);
  if (!asks.ok) {
    return couldNotRun(asks.error);
  }
  const results = await runCases({ ...cases, ...asks.value });
  if (!results.ok) {
    return couldNotRun(results.error);
  }
  const missed =
    held === undefined ? [] : judgeList(held.list, results.value, ruleNames(asks.value.ontology));
  return report(results.value, missed, held?.files ?? []);
}

/** Run the cases of the repository at `cwd`, or those that are asked for; or one query. */
export async function runCaseCommand(input: CommandInput): Promise<CommandResult> {
  const asked = readCaseFlags(input.argv);
  if (!asked.ok) {
    return wronglyCalled(asked.error, USAGE);
  }
  if (asked.value.kind === 'help') {
    return { exitCode: 0, output: [USAGE], errors: [] };
  }
  return asked.value.kind === 'query'
    ? runQuery(input, asked.value)
    : run(input, asked.value.cases, asked.value.shapes);
}
