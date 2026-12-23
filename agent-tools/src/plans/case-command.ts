/**
 * The run of the cases, as `repo-validators:check` starts it: every rule of the
 * planning ontology against the plans that were written to break it.
 *
 * @packageDocumentation
 */

import { parseFlags } from '../core/parse-flags.js';
import { hasRules, readOntology } from './build-graph.js';
import {
  couldNotRun,
  NO_RULE,
  wronglyCalled,
  type CommandInput,
  type CommandResult,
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

Options (none is required). A path is from the repository's root, or a whole one:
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

/** The parts of a list with commas, or nothing when the flag was not given. */
function listOf(value: string | undefined): readonly string[] | undefined {
  return value?.split(',');
}

async function run(
  { cwd, fileSystem }: CommandInput,
  asked: readonly string[] | undefined,
  ruleFiles: readonly string[] | undefined,
): Promise<CommandResult> {
  const cases = await readCases(cwd, fileSystem, asked);
  if (!cases.ok) {
    return couldNotRun(cases.error);
  }
  const base = await readBase(cwd, fileSystem);
  if (!base.ok) {
    return couldNotRun(base.error);
  }
  const files = await readOntologyFiles(cwd, fileSystem, ruleFiles);
  const ontology = files.ok ? readOntology(files.value) : files;
  if (!ontology.ok) {
    return couldNotRun(ontology.error);
  }
  if (ruleFiles === undefined && !hasRules(ontology.value)) {
    return NO_RULE;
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
      cases: { type: 'string' },
      shapes: { type: 'string' },
      help: { type: 'boolean' },
    },
  });
  if (!flags.ok) {
    return wronglyCalled(flags.error.message, USAGE);
  }
  const { cases, shapes, help } = flags.value;
  if (help === true) {
    return { exitCode: 0, output: [USAGE], errors: [] };
  }
  return run(input, listOf(cases), shapes === 'none' ? [] : listOf(shapes));
}
