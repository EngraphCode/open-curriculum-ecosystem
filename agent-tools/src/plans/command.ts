/**
 * The `plans` command: read plans, check them, and print what is wrong or, with nothing
 * wrong, what is in progress, which work is ready, and what the rest waits for.
 *
 * It is given the time, the file system, git and a source of chance, so nothing here reads a
 * clock or a disk by itself.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import { askAnswers, readAnswerQueries } from './answer-queries.js';
import {
  formsOf,
  hasRules,
  readOntology,
  type PlanningGraph,
  type PlanningOntology,
} from './build-graph.js';
import { causesOf, type Causes } from './causes.js';
import { checkPlans, type PlanCheck } from './check-plans.js';
import {
  couldNotRun,
  noRuleIn,
  wronglyCalled,
  type CommandInput,
  type CommandResult,
  type CouldNotRunError,
} from './command-result.js';
import type { PlanWriter } from './file-system.js';
import { gather, type Gathered } from './gather.js';
import { inOrder } from './in-order.js';
import { planWordsOf } from './plan-words.js';
import { printAnswers } from './print-answers.js';
import { printLists } from './print-lists.js';
import { printMain, printWithoutTerm } from './print-main.js';
import { onOneLine, printCheck, printDerived } from './print.js';
import { OWN_ROOT, readFlags, USAGE, type Asked, type AskedRoot } from './read-flags.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from './read-ontology.js';
import { stampOntology, stampPlans } from './stamp-command.js';
import { newId, type Mint } from './uuid-v7.js';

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

/** The lines of the answers, with an empty one before each section. */
async function answerLines(
  graph: PlanningGraph,
  withMap: boolean,
  { cwd, fileSystem }: PlansCommandInput,
): Promise<Result<readonly string[], CouldNotRunError>> {
  const queries = await readAnswerQueries(cwd, fileSystem);
  const answers = queries.ok ? askAnswers(graph, queries.value) : queries;
  if (!answers.ok) {
    return answers;
  }
  const { map, inProgress, ready, notReady, nobodyActing } = printAnswers(answers.value);
  const sections = [inProgress, ready, notReady, nobodyActing, ...(withMap ? [map] : [])];
  return ok(sections.flatMap((lines) => ['', ...lines]));
}

/** What the program found out that no rule can ask for, and what the relations made. */
const foundLines = ({ withoutTerm, derived }: PlanningGraph): readonly string[] => [
  ...printWithoutTerm(withoutTerm),
  ...printDerived(derived),
];

/** What a check of plans leaves behind: the roots, what is wrong, and the answers where nothing is. */
async function report(
  checked: PlanCheck,
  { lists, main, causes }: Pick<Gathered, 'lists' | 'main'> & { readonly causes: Causes },
  { roots, withMap }: Asked,
  input: PlansCommandInput,
): Promise<CommandResult> {
  const { faults, graph } = checked;
  const isRight = faults.length === 0;
  const answers =
    isRight && graph !== undefined ? await answerLines(graph, withMap, input) : ok([]);
  if (!answers.ok) {
    return couldNotRun(answers.error);
  }
  const output = [
    ...rootLines(roots),
    ...printLists(lists),
    ...printMain(main),
    ...(graph === undefined ? [] : foundLines(graph)),
    '',
    ...printCheck(checked, causes),
    ...answers.value,
  ];
  return { exitCode: isRight ? 0 : 1, output, errors: [] };
}

async function checkGathered(
  { plans, places, lists, main }: Gathered,
  ontology: PlanningOntology,
  asked: Asked,
  input: PlansCommandInput,
): Promise<CommandResult> {
  const now = new Date(input.mint.now).toISOString();
  const checked = await checkPlans(plans, ontology, places, now);
  if (!checked.ok) {
    return couldNotRun(checked.error);
  }
  const { faults, graph, rulesRan } = checked.value;
  if (rulesRan && !hasRules(ontology)) {
    return couldNotRun(noRuleIn(ONTOLOGY_FOLDER));
  }
  const causes = graph === undefined ? ok(new Map()) : await causesOf(faults, graph, ontology, now);
  return causes.ok
    ? report(checked.value, { lists, main, causes: causes.value }, asked, input)
    : couldNotRun(causes.error);
}

const NO_PLANS = `This repository has no plans in \`${OWN_ROOT.folder}\`, nor anywhere else. For another repository's, give \`--root <repository>=<whole path>\`.`;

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
  const { plans, lists, main } = gathered.value;
  const mayHaveNone = asked.roots.every(({ inCheckout }) => inCheckout !== undefined);
  return mayHaveNone && plans.plans.length === 0
    ? { exitCode: 0, output: [NO_PLANS, ...printLists(lists), ...printMain(main)], errors: [] }
    : checkGathered(gathered.value, ontology.value, asked, input);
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
  return runAsked(asked.value, input);
}
