/**
 * The `plans` command: read plans, check them, and print what is wrong, what is
 * in progress, which work is ready, and what blocks the rest.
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
import { inOrder } from './in-order.js';
import { printAnswers } from './print-answers.js';
import { onOneLine, printCheck } from './print.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from './read-ontology.js';
import { readRoots, type PlanSet, type Root } from './read-roots.js';

/** What the command is run with. */
export interface PlansCommandInput extends CommandInput {
  /** The time that the rules are given, as an `xsd:dateTime` with its zone. */
  readonly now: string;
}

const OWN_ROOT = { repository: 'open-curriculum-ecosystem', folder: '.agent/plans/tiers' };

const USAGE = `Usage: pnpm agent-tools:plans [--root <repository>=<folder>]... [--map]

Prints which folder each repository's plans are read from. Then it checks the plan files against the
rules of the planning ontology, and prints what is wrong; what is in progress, and who has taken it;
what was taken long ago, more than 24 hours or at a time still to come, so that somebody asks; which
work plans are ready, in the order in which to take them up; what blocks each of the others; and
what is stated with nobody acting on it. It changes no plan.
The Coordinator who runs a delivery plan, or a repair that is in none, gives its work out. Work is
taken when the agent that takes it writes \`taken_by\` and \`taken_at\` in its file, in its first
commit. Until that commit reaches a checkout, the command there still counts the work as not taken.
While a file cannot be read, no rule is run and no answer is given.
A root is a folder of plans. A plan is a file in it, at any depth, whose name ends in .md. A
README.md and a .DS_Store are passed over. Any other file in a root is refused, and so is a
symbolic link.
The rules, the themes and the queries for the answers are read from ${ONTOLOGY_FOLDER}
in the repository that the command is run in.
Only the list of themes of that repository is known, so a plan of another repository leaves
\`themes\` out.

Options (none is required):
  --root <repository>=<folder>  A repository's name, and the folder that holds its plans: a whole
                                path, or one from the root of the checkout that the command is run
                                in. May be given more than once, each time with another name.
                                Default: ${OWN_ROOT.repository}=${OWN_ROOT.folder}
  --map                         Print last what serves what, as a nested list of the plans.
  --help                        Print this.

Exit codes: 0 with no error in a plan, 1 with one, 2 when the check could not be made.

Examples:
  pnpm agent-tools:plans --root ${OWN_ROOT.repository}=${OWN_ROOT.folder}
  pnpm agent-tools:plans --root example-plans=/work/example-plans/plans`;

/** A root, and its folder as it was given. */
interface AskedRoot extends Root {
  readonly given: string;
}

function toRoot(text: string, cwd: string): Result<AskedRoot, string> {
  const at = text.indexOf('=');
  const folder = text.slice(at + 1);
  return at < 1 || folder === ''
    ? err(`Invalid flags: --root is given "${text}". It takes <repository>=<folder>.`)
    : ok({ repository: text.slice(0, at), folder: path.resolve(cwd, folder), given: folder });
}

/** What the command is asked to do. */
interface Asked {
  /** None when none is given. */
  readonly roots: readonly AskedRoot[];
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
  const roots: AskedRoot[] = [];
  for (const text of flags.value.root ?? []) {
    const root = toRoot(text, cwd);
    if (!root.ok) {
      return root;
    }
    roots.push(root.value);
  }
  return ok({ roots, withMap: flags.value.map === true });
}

/** Which folder the plans of each repository are read from, by the repository's name. */
const rootLines = (roots: readonly AskedRoot[]): readonly string[] =>
  roots
    .toSorted((a, b) => inOrder(a.repository, b.repository))
    .map(({ repository, given }) => onOneLine(`${repository} = ${given}`));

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
  const { map, ...always } = printAnswers(answers.value);
  const { inProgress, takenLongAgo, ready, notReady, nobodyActing } = always;
  const sections = [inProgress, takenLongAgo, ready, notReady, nobodyActing];
  return ok([...sections, ...(withMap ? [map] : [])].flatMap((lines) => ['', ...lines]));
}

/** What a check of plans leaves behind: the roots, what is wrong, and the answers where the rules ran. */
async function report(
  checked: PlanCheck,
  { roots, withMap }: Asked,
  input: PlansCommandInput,
): Promise<CommandResult> {
  const { faults, graph } = checked;
  const answers = graph === undefined ? ok([]) : await answerLines(graph, withMap, input);
  if (!answers.ok) {
    return couldNotRun(answers.error);
  }
  const hasError = faults.some(({ severity }) => severity === 'error');
  const output = [...rootLines(roots), '', ...printCheck(checked), ...answers.value];
  return { exitCode: hasError ? 1 : 0, output, errors: [] };
}

async function checkPlanSet(
  plans: PlanSet,
  asked: Asked,
  input: PlansCommandInput,
): Promise<CommandResult> {
  const { cwd, fileSystem, now } = input;
  const files = await readOntologyFiles(cwd, fileSystem);
  const ontology = files.ok ? readOntology(files.value) : files;
  if (!ontology.ok) {
    return couldNotRun(ontology.error);
  }
  const checked = await checkPlans(plans, ontology.value, now);
  if (!checked.ok) {
    return couldNotRun(checked.error);
  }
  return checked.value.rulesRan && !hasRules(ontology.value)
    ? couldNotRun(noRuleIn(ONTOLOGY_FOLDER))
    : report(checked.value, asked, input);
}

async function checkRoots(asked: Asked, input: PlansCommandInput): Promise<CommandResult> {
  const plans = await readRoots(asked.roots, input.fileSystem);
  return plans.ok ? checkPlanSet(plans.value, asked, input) : couldNotRun(plans.error);
}

const NO_PLANS = `This repository has no plans in \`${OWN_ROOT.folder}\`. For another repository's, give \`--root <repository>=<whole path>\`.`;

/** Check the plans of the repository itself, which may have none yet, nor the folder for them. */
async function checkOwnRoot(asked: Asked, input: PlansCommandInput): Promise<CommandResult> {
  const folder = path.join(input.cwd, OWN_ROOT.folder);
  const none: CommandResult = { exitCode: 0, output: [NO_PLANS], errors: [] };
  const there = await readFolder(input.fileSystem, folder);
  if (!there.ok && there.error.name === 'missing-file') {
    return none;
  }
  const roots = [{ ...OWN_ROOT, folder, given: OWN_ROOT.folder }];
  const plans = await readRoots(roots, input.fileSystem);
  if (!plans.ok) {
    return couldNotRun(plans.error);
  }
  return plans.value.plans.length === 0
    ? none
    : checkPlanSet(plans.value, { ...asked, roots }, input);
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
