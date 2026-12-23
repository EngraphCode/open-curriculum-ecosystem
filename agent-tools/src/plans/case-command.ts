/**
 * The run of the cases, as `planning-ontology:check` starts it: every rule of the
 * planning ontology against the plans that were written to break it.
 *
 * @packageDocumentation
 */

import { err, type Result } from '@oaknational/result';

import { readCaseSet } from './all-cases.js';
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
import { runQuery } from './query-command.js';
import { BASE_THEMES } from './read-cases.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from './read-ontology.js';
import { runCases, type CaseResult } from './run-cases.js';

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

async function run(
  input: CommandInput,
  asked: readonly string[] | undefined,
  ruleFiles: readonly string[] | undefined,
): Promise<CommandResult> {
  const set = await readCaseSet(input, asked);
  if (!set.ok) {
    return couldNotRun(set.error);
  }
  const ontology = await readRules(input, ruleFiles);
  if (!ontology.ok) {
    return couldNotRun(ontology.error);
  }
  const { held, ...cases } = set.value;
  const results = await runCases({ ...cases, ontology: ontology.value });
  if (!results.ok) {
    return couldNotRun(results.error);
  }
  const missed =
    held === undefined ? [] : judgeList(held.list, results.value, ruleNames(ontology.value));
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
