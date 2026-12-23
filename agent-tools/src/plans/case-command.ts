/**
 * The run of the cases, as `repo-validators:check` starts it: every rule of the
 * planning ontology against the plans that were written to break it.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { parseFlags } from '../core/parse-flags.js';
import { hasRules, readOntology, type PlanningOntology } from './build-graph.js';
import {
  couldNotRun,
  noRuleIn,
  wronglyCalled,
  type CommandInput,
  type CommandResult,
  type CouldNotRunError,
} from './command-result.js';
import { BASE_FOLDER, CASES_FOLDER, readBase, readCases } from './read-cases.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from './read-ontology.js';
import { runCases, type CaseResult } from './run-cases.js';

const NAME = 'validate-planning-ontology';
const COMMAND = `pnpm --filter @oaknational/agent-tools ${NAME}`;

const USAGE = `Usage: ${COMMAND} [--cases <case>,...] [--shapes <file>,...]

Runs cases against the rules of the planning ontology. A case is a folder with a case.json and
the plans of each repository in it, which are laid over ${BASE_FOLDER}.
A case is refused when a rule fires that it does not name, or one that it names does not, at
that place and with that severity.

Whatever else a case folder holds is refused, but for a .DS_Store, which is passed over. In a
repository's folder each file whose name ends in .md is a plan, but for a README.md, which is
passed over. A symbolic link is refused.

Options (none is required, and each is given once). A path is from the repository's root, or a whole one:
  --cases <case>,...    The name of each case, or the path of its folder, anywhere. A path has
                        a / in it.
                        Default: every folder of ${CASES_FOLDER}
  --shapes <file>,...   The files of the rules: .ttl for shapes, .rq for a rule that is a query.
                        They have to be complete in themselves. "none" runs the loader alone.
                        Default: every file of ${ONTOLOGY_FOLDER}/shapes
                        and ${ONTOLOGY_FOLDER}/queries/rules
  --help                Print this.

Exit codes: 0 when every case is as it says, 1 when one is not, 2 when the cases could not be run.

Example:
  ${COMMAND} --cases proof-kind --shapes ${ONTOLOGY_FOLDER}/shapes/shared.ttl`;

function report(results: readonly CaseResult[]): CommandResult {
  const wrong = results.filter(({ mismatches }) => mismatches.length > 0);
  const all = String(results.length);
  if (wrong.length === 0) {
    return { exitCode: 0, output: [`${NAME}: OK (${all} case(s) as expected).`], errors: [] };
  }
  const lines = wrong.flatMap(({ name, mismatches }) => [
    `  ${name}`,
    ...mismatches.map((mismatch) => `    - ${mismatch}`),
  ]);
  return {
    exitCode: 1,
    output: [],
    errors: [`${NAME}: ${String(wrong.length)} of ${all} case(s) not as expected:`, ...lines],
  };
}

/** The parts of a flag's list with commas, or nothing when the flag was not given. */
function listOf(
  flag: string,
  given: readonly string[] = [],
): Result<readonly string[] | undefined, string> {
  return given.length > 1
    ? err(`Invalid flags: --${flag} is given twice. Give it once, with commas in its list.`)
    : ok(given[0]?.split(','));
}

/** Read the ontology with its rules. To be asked for no rule is right, and to find none is not. */
async function readRules(
  { cwd, fileSystem }: CommandInput,
  ruleFiles: readonly string[] | undefined,
): Promise<Result<PlanningOntology, CouldNotRunError>> {
  const files = await readOntologyFiles(cwd, fileSystem, ruleFiles);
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
  const cases = await readCases(input.cwd, input.fileSystem, asked);
  if (!cases.ok) {
    return couldNotRun(cases.error);
  }
  const base = await readBase(input.cwd, input.fileSystem);
  if (!base.ok) {
    return couldNotRun(base.error);
  }
  const ontology = await readRules(input, ruleFiles);
  if (!ontology.ok) {
    return couldNotRun(ontology.error);
  }
  const results = await runCases({
    cases: cases.value,
    base: base.value,
    ontology: ontology.value,
  });
  return results.ok ? report(results.value) : couldNotRun(results.error);
}

/** Run the cases of the repository at `cwd`, or those that are asked for. */
export async function runCaseCommand(input: CommandInput): Promise<CommandResult> {
  const flags = parseFlags({
    args: [...input.argv],
    options: {
      cases: { type: 'string', multiple: true },
      shapes: { type: 'string', multiple: true },
      help: { type: 'boolean' },
    },
  });
  if (!flags.ok) {
    return wronglyCalled(flags.error.message, USAGE);
  }
  if (flags.value.help === true) {
    return { exitCode: 0, output: [USAGE], errors: [] };
  }
  const cases = listOf('cases', flags.value.cases);
  if (!cases.ok) {
    return wronglyCalled(cases.error, USAGE);
  }
  const shapes = listOf('shapes', flags.value.shapes);
  if (!shapes.ok) {
    return wronglyCalled(shapes.error, USAGE);
  }
  const isNone = shapes.value?.join(',') === 'none';
  return run(input, cases.value, isNone ? [] : shapes.value);
}
