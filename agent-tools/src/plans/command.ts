/**
 * The `plans` command: read plans, check them, and print what is wrong, which
 * work is ready, and what blocks the rest.
 *
 * It is given the time and the file system, so nothing here reads a clock or a
 * disk by itself.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { parseFlags } from '../core/parse-flags.js';
import { askAnswers, readAnswerQueries } from './answer-queries.js';
import { hasRules, readOntology, type PlanningGraph } from './build-graph.js';
import { checkPlans, type PlanCheck } from './check-plans.js';
import {
  couldNotRun,
  noRuleIn,
  wronglyCalled,
  type CommandInput,
  type CommandResult,
  type CouldNotRunError,
} from './command-result.js';
import { readFolder } from './file-system.js';
import { printAnswers } from './print-answers.js';
import { printCheck } from './print.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from './read-ontology.js';
import { readRoots, type Root } from './read-roots.js';

/** What the command is run with. */
export interface PlansCommandInput extends CommandInput {
  /** The time that the rules are given, as an `xsd:dateTime` with its zone. */
  readonly now: string;
}

const OWN_ROOT = { repository: 'open-curriculum-ecosystem', folder: '.agent/plans/tiers' };

const USAGE = `Usage: pnpm agent-tools:plans [--root <repository>=<folder>]... [--map]

Checks plan files against the rules of the planning ontology, and prints what is wrong; then which
work plans are ready, in the order in which to take them up; what blocks each of the others; what is
stated with nobody acting on it; and what waits on work elsewhere. It changes no plan.
While a file cannot be read, no rule is run and no answer is given.
A root is a folder of plans. A plan is a file in it, at any depth, whose name ends in .md. A
README.md and a .DS_Store are passed over. Any other file in a root is refused, and so is a
symbolic link.
The rules, the themes and the queries for the answers are read from ${ONTOLOGY_FOLDER}
in the repository that the command is run in.
Only the list of themes of that repository is known, so a plan of another repository leaves
\`themes\` out.

Options (none is required):
  --root <repository>=<folder>  A repository's name, and the folder that holds its plans, from the
                                repository's root or as a whole path. May be given more than once,
                                each time with another name.
                                Default: ${OWN_ROOT.repository}=${OWN_ROOT.folder}
  --map                         Print last what serves what, as a nested list of the plans.
  --help                        Print this.

Exit codes: 0 with no error in a plan, 1 with one, 2 when the check could not be made.

Example:
  pnpm agent-tools:plans --root ${OWN_ROOT.repository}=${OWN_ROOT.folder}`;

function toRoot(text: string, cwd: string): Result<Root, string> {
  const at = text.indexOf('=');
  const folder = text.slice(at + 1);
  return at < 1 || folder === ''
    ? err(`Invalid flags: --root is given "${text}". It takes <repository>=<folder>.`)
    : ok({ repository: text.slice(0, at), folder: path.resolve(cwd, folder) });
}

/** What the command is asked to do. */
interface Asked {
  /** None when none is given. */
  readonly roots: readonly Root[];
  readonly withMap: boolean;
}

/** What is asked; `help`; or what is wrong with the flags. */
function readFlags(argv: readonly string[], cwd: string): Result<Asked | 'help', string> {
  const flags = parseFlags({
    args: [...argv],
    options: {
      root: { type: 'string', multiple: true },
      map: { type: 'boolean' },
      help: { type: 'boolean' },
    },
  });
  if (!flags.ok) {
    return err(flags.error.message);
  }
  if (flags.value.help === true) {
    return ok('help');
  }
  const roots: Root[] = [];
  for (const text of flags.value.root ?? []) {
    const root = toRoot(text, cwd);
    if (!root.ok) {
      return root;
    }
    roots.push(root.value);
  }
  return ok({ roots, withMap: flags.value.map === true });
}

/** The lines of the answers, with an empty one before each section. */
async function answerLines(
  graph: PlanningGraph,
  withMap: boolean,
  { cwd, fileSystem, now }: PlansCommandInput,
): Promise<Result<readonly string[], CouldNotRunError>> {
  const queries = await readAnswerQueries(cwd, fileSystem);
  const answers = queries.ok ? askAnswers(graph, queries.value, now) : queries;
  if (!answers.ok) {
    return answers;
  }
  const { ready, notReady, nobodyActing, waiting, map } = printAnswers(answers.value);
  const sections = [ready, notReady, nobodyActing, waiting, ...(withMap ? [map] : [])];
  return ok(sections.flatMap((lines) => ['', ...lines]));
}

/** What a check of plans leaves behind: what is wrong, and the answers where the rules ran. */
async function report(
  checked: PlanCheck,
  withMap: boolean,
  input: PlansCommandInput,
): Promise<CommandResult> {
  const { faults, graph } = checked;
  const answers = graph === undefined ? ok([]) : await answerLines(graph, withMap, input);
  if (!answers.ok) {
    return couldNotRun(answers.error);
  }
  const hasError = faults.some(({ severity }) => severity === 'error');
  const output = [...printCheck(checked), ...answers.value];
  return { exitCode: hasError ? 1 : 0, output, errors: [] };
}

async function checkRoots(
  { roots, withMap }: Asked,
  input: PlansCommandInput,
): Promise<CommandResult> {
  const { cwd, fileSystem, now } = input;
  const plans = await readRoots(roots, fileSystem);
  if (!plans.ok) {
    return couldNotRun(plans.error);
  }
  const files = await readOntologyFiles(cwd, fileSystem);
  const ontology = files.ok ? readOntology(files.value) : files;
  if (!ontology.ok) {
    return couldNotRun(ontology.error);
  }
  const checked = await checkPlans(plans.value, ontology.value, now);
  if (!checked.ok) {
    return couldNotRun(checked.error);
  }
  return checked.value.rulesRan && !hasRules(ontology.value)
    ? couldNotRun(noRuleIn(ONTOLOGY_FOLDER))
    : report(checked.value, withMap, input);
}

/** Check the plans of the repository itself, which may have none in the new form yet. */
async function checkOwnRoot(asked: Asked, input: PlansCommandInput): Promise<CommandResult> {
  const folder = path.join(input.cwd, OWN_ROOT.folder);
  const there = await readFolder(input.fileSystem, folder);
  return !there.ok && there.error.name === 'missing-file'
    ? { exitCode: 0, output: ['There are no plans in the new form.'], errors: [] }
    : checkRoots({ ...asked, roots: [{ ...OWN_ROOT, folder }] }, input);
}

/** Run the command. */
export async function runPlansCommand(input: PlansCommandInput): Promise<CommandResult> {
  const asked = readFlags(input.argv, input.cwd);
  if (!asked.ok) {
    return wronglyCalled(asked.error, USAGE);
  }
  if (asked.value === 'help') {
    return { exitCode: 0, output: [USAGE], errors: [] };
  }
  return asked.value.roots.length === 0
    ? checkOwnRoot(asked.value, input)
    : checkRoots(asked.value, input);
}
