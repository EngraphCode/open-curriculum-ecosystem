/**
 * The `plans` command: read plans, check them, and print what is wrong, what to review and, with
 * nothing wrong, what is in progress, and what waits for what or conflicts with it.
 *
 * It is given the time, the file system, git and a source of chance, so nothing here reads a
 * clock or a disk by itself.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import { askAnswers, askUnderErrors, readAnswerQueries } from './answer-queries.js';
import {
  hasRules,
  readOntology,
  type PlanningGraph,
  type PlanningOntology,
} from './build-graph.js';
import { formsOf } from './forms.js';
import { checkPlans, type PlanCheck } from './check-plans.js';
import {
  couldNotRun,
  noRuleIn,
  wronglyCalled,
  type CommandInput,
  type CommandResult,
  type CouldNotRunError,
} from './command-result.js';
import { gather, type Gathered } from './gather.js';
import { inOrder } from './in-order.js';
import { repositoryLists } from './list-facts.js';
import { writeNewPlan } from './new-plan/new-command.js';
import { LIST_NAMES, listOf, type ListName } from './own-lists.js';
import type { ReadRegisters } from './plan-line.js';
import { planWordsOf } from './plan-words.js';
import { printAnswers, printUnderErrors } from './print-answers.js';
import { printAlone, printLists } from './print-lists.js';
import { printMain } from './print-main.js';
import { onOneLine, printCheck, printDerived } from './print.js';
import { OWN_ROOT, readFlags, USAGE, type Asked, type AskedRoot } from './read-flags.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from './read-ontology.js';
import { stampOntology, stampPlans } from './stamp-command.js';
import { newId, type Mint } from './uuid-v7.js';
import type { PlanWriter } from './write-file.js';

/** What the command is run with. */
export interface PlansCommandInput extends CommandInput {
  readonly fileSystem: PlanWriter;
  readonly runGit: GitRunner;
  /** The time, for the rules that ask for it and for new ids, and chance, for new ids. */
  readonly mint: Mint;
}

/** Which folder the plans of each repository are read from, by the repository's name. */
const rootLines = (roots: readonly AskedRoot[]): readonly string[] =>
  roots
    .toSorted((a, b) => inOrder(a.repository, b.repository))
    .map(({ repository, given }) => onOneLine(`${repository} = ${given}`));

/** The lines of each section that has any, with an empty one before it. */
const apart = (sections: readonly (readonly string[])[]): readonly string[] =>
  sections.flatMap((lines) => (lines.length === 0 ? [] : ['', ...lines]));

/** Which part of the print a person asks for by an option, and the registers that a list speaks of. */
type Options = Pick<Asked, 'withMap' | 'withRequests'> & {
  readonly registers: ReadRegisters;
};

/** The lists that are printed always, with those whose option was given. */
const listsAskedFor = ({ withRequests }: Pick<Options, 'withRequests'>): readonly ListName[] =>
  LIST_NAMES.filter((name) => withRequests || listOf(name).option !== 'requests');

/** The lines of the answers, with an empty one before each section. */
async function answerLines(
  graph: PlanningGraph,
  options: Options,
  { cwd, fileSystem }: PlansCommandInput,
): Promise<Result<readonly string[], CouldNotRunError>> {
  const queries = await readAnswerQueries(cwd, fileSystem);
  const asked = queries.ok
    ? askAnswers(graph, queries.value, listsAskedFor(options), options.registers)
    : queries;
  if (!asked.ok) {
    return asked;
  }
  const { answers, lists } = asked.value;
  const printed = printAnswers(answers, options.registers.leftOut);
  const sections = [
    lists.get('goalsInForce') ?? [],
    printed.requests,
    printed.requestsNotLookedUp,
    lists.get('requestList') ?? [],
    lists.get('events') ?? [],
    printed.inProgress,
    printed.blocked,
    printed.nobodyActing,
    lists.get('notAdvanced') ?? [],
    printed.yielded,
    printed.unwrittenProofs,
    printed.withoutAgreement,
    ...(options.withMap ? [printed.map] : []),
  ];
  return ok(apart(sections));
}

/** The lines of what is known also where a plan breaks a rule. */
async function linesUnderErrors(
  graph: PlanningGraph,
  options: Options,
  { cwd, fileSystem }: PlansCommandInput,
): Promise<Result<readonly string[], CouldNotRunError>> {
  const queries = await readAnswerQueries(cwd, fileSystem);
  const known = queries.ok
    ? askUnderErrors(graph, queries.value, listsAskedFor(options), options.registers)
    : queries;
  if (!known.ok) {
    return known;
  }
  const { answers, lists } = known.value;
  const printed = printUnderErrors(answers, options.registers.leftOut);
  const own = [lists.get('requestList') ?? [], lists.get('notAdvanced') ?? []];
  return ok(
    apart([printed.requests, printed.requestsNotLookedUp, ...own, printed.withoutAgreement]),
  );
}

/** What stands under the errors. With no graph nothing is known, and with an error the requests, the goals that no delivery plan advances yet, and the upkeep with no agreement of its own. */
async function linesUnder(
  graph: PlanningGraph | undefined,
  isRight: boolean,
  options: Options,
  input: PlansCommandInput,
): Promise<Result<readonly string[], CouldNotRunError>> {
  if (graph === undefined) {
    return ok([]);
  }
  return isRight ? answerLines(graph, options, input) : linesUnderErrors(graph, options, input);
}

/** What a check of plans leaves behind: the roots, what is wrong, and the answers where nothing is. */
async function report(
  checked: PlanCheck,
  { lists, main, registers, withoutRegister, leftOut }: Omit<Gathered, 'plans' | 'places'>,
  asked: Asked,
  input: PlansCommandInput,
): Promise<CommandResult> {
  const { faults, graph } = checked;
  const isRight = faults.length === 0;
  const answers = await linesUnder(
    graph,
    isRight,
    { ...asked, registers: { registers, withoutRegister, leftOut } },
    input,
  );
  if (!answers.ok) {
    return couldNotRun(answers.error);
  }
  const output = [
    ...rootLines(asked.roots),
    ...printLists(lists),
    ...printAlone(lists),
    ...printMain(main),
    ...(graph === undefined ? [] : printDerived(graph.derived)),
    '',
    ...printCheck(checked),
    ...answers.value,
  ];
  return { exitCode: isRight ? 0 : 1, output, errors: [] };
}

async function checkGathered(
  { plans, places, ...read }: Gathered,
  ontology: PlanningOntology,
  asked: Asked,
  input: PlansCommandInput,
): Promise<CommandResult> {
  const now = new Date(input.mint.now).toISOString();
  const run = { ...plans, lists: repositoryLists(read) };
  const checked = await checkPlans(run, ontology, places, now);
  if (!checked.ok) {
    return couldNotRun(checked.error);
  }
  return checked.value.rulesRan && !hasRules(ontology)
    ? couldNotRun(noRuleIn(ONTOLOGY_FOLDER))
    : report(checked.value, read, asked, input);
}

async function runOver(asked: Asked, input: PlansCommandInput): Promise<CommandResult> {
  const files = await readOntologyFiles(input.cwd, input.fileSystem);
  const ontology = files.ok ? readOntology(files.value) : files;
  if (!ontology.ok) {
    return couldNotRun(ontology.error);
  }
  const { fileSystem, runGit } = input;
  const { against } = asked;
  const words = planWordsOf(ontology.value);
  if (asked.mode === 'stamp') {
    const { mint } = input;
    return stampPlans(asked.roots, { fileSystem, runGit, words, mint, ontology: ontology.value });
  }
  const forms = formsOf(ontology.value);
  const gathered = await gather(asked, { fileSystem, runGit, against, words, forms });
  if (!gathered.ok) {
    return couldNotRun(gathered.error);
  }
  return checkGathered(gathered.value, ontology.value, asked, input);
}

/** Run over the roots that are asked for, or over the plans of the repository itself. */
async function runAsked(asked: Asked, input: PlansCommandInput): Promise<CommandResult> {
  if (asked.mode === 'stamp-ontology') {
    return stampOntology(input.cwd, input.fileSystem, input.mint);
  }
  if (asked.roots.length > 0) {
    return runOver(asked, input);
  }
  const own = {
    ...OWN_ROOT,
    folder: path.join(input.cwd, OWN_ROOT.folder),
    given: OWN_ROOT.folder,
    inCheckout: { top: input.cwd, plansFolder: `${OWN_ROOT.folder}/` },
  };
  return runOver({ ...asked, roots: [own] }, input);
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
  if ('ids' in asked.value) {
    const output = Array.from({ length: asked.value.ids }, () => newId(input.mint));
    return { exitCode: 0, output, errors: [] };
  }
  if ('newPlan' in asked.value) {
    return writeNewPlan(asked.value.newPlan, input);
  }
  return runAsked(asked.value, input);
}
