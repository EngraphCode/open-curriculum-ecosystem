/**
 * The run of the cases: each rule is seen to refuse what it is for, and nothing near it.
 *
 * @packageDocumentation
 */

import { PLAN_FILE_ERROR_NAMES } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';

import { readOntology, ruleNames, type PlanningOntology } from '../build-graph.js';
import { askAnswers, type AnswerQueries } from '../answer-queries.js';
import { checkPlans, type PlanCheck, type PlanFault } from '../check-plans.js';
import type { CouldNotRunError } from '../command-result.js';
import { inOrder } from '../in-order.js';
import { printAnswers } from '../print-answers.js';
import type { OntologyFiles } from '../read-ontology.js';
import type { Change, PrintCase, RuleCases } from './case-form.js';
import { layCase, type Ground } from './lay-case.js';

/** What the rules are read from, kept from one case to the next where no case changes them. */
class Ontologies {
  readonly #read = new Map<OntologyFiles, PlanningOntology>();

  of(files: OntologyFiles): Result<PlanningOntology, CouldNotRunError> {
    const known = this.#read.get(files);
    if (known !== undefined) {
      return ok(known);
    }
    const ontology = readOntology(files);
    if (ontology.ok) {
      this.#read.set(files, ontology.value);
    }
    return ontology;
  }
}

const nameOf = ({ rule, place }: PlanFault): string => `${rule} at ${place}`;

/** Lay a set and check it, or say why it cannot be. */
async function checkSet(
  ground: Ground,
  changes: readonly Change[],
  ontologies: Ontologies,
): Promise<Result<PlanCheck, string>> {
  const laid = layCase(ground, changes);
  if (!laid.ok) {
    return laid;
  }
  const { plans, records, repositories, places, ontology: files } = laid.value;
  const ontology = ontologies.of(files);
  if (!ontology.ok) {
    return err(ontology.error.message);
  }
  const checked = await checkPlans(
    { plans, records, repositories, main: [] },
    ontology.value,
    places,
    ground.facts.now,
  );
  return checked.ok ? checked : err(checked.error.message);
}

/** What is wrong with what a set was refused for, as lines, or nothing. */
function differences(found: ReadonlySet<string>, wanted: ReadonlySet<string>): readonly string[] {
  return [
    ...[...wanted].filter((name) => !found.has(name)).map((name) => `is not refused by ${name}`),
    ...[...found].filter((name) => !wanted.has(name)).map((name) => `is refused by ${name}`),
  ].toSorted(inOrder);
}

/** Lay one set and say, under its name, how what is refused differs from what is wanted. */
async function judge(
  name: string,
  changes: readonly Change[],
  wanted: readonly string[],
  ground: Ground,
  ontologies: Ontologies,
): Promise<readonly string[]> {
  const checked = await checkSet(ground, changes, ontologies);
  const wrong = checked.ok
    ? differences(new Set(checked.value.faults.map(nameOf)), new Set(wanted))
    : [`cannot be run: ${checked.error}`];
  return wrong.map((line) => `${name} ${line}`);
}

async function runRule(
  { rule, refused, twins }: RuleCases,
  ground: Ground,
  ontologies: Ontologies,
): Promise<readonly string[]> {
  const wrong: string[] = [];
  for (const [index, { at, changes, also }] of refused.entries()) {
    const wanted = [...at.map((place) => `${rule} at ${place}`), ...also];
    const name = `${rule}, refused ${String(index + 1)},`;
    wrong.push(...(await judge(name, changes, wanted, ground, ontologies)));
  }
  for (const [index, changes] of twins.entries()) {
    const name = `${rule}, twin ${String(index + 1)},`;
    wrong.push(...(await judge(name, changes, [], ground, ontologies)));
  }
  return wrong;
}

/** Say how what is printed of a set differs from what the case says. */
async function runPrint(
  { says, changes, sections }: PrintCase,
  ground: Ground,
  queries: AnswerQueries,
  ontologies: Ontologies,
): Promise<readonly string[]> {
  const name = `The print in which ${says}`;
  const checked = await checkSet(ground, changes, ontologies);
  if (!checked.ok) {
    return [`${name} cannot be made: ${checked.error}`];
  }
  const { faults, graph } = checked.value;
  if (faults.length > 0 || graph === undefined) {
    return faults.map((fault) => `${name} is refused by ${nameOf(fault)}`);
  }
  const answers = askAnswers(graph, queries);
  if (!answers.ok) {
    return [`${name} cannot be made: ${answers.error.message}`];
  }
  const printed = printAnswers(answers.value);
  return typeSafeEntries(sections).flatMap(([section, wanted]) => {
    const lines = printed[section].join('\n');
    return wanted === undefined || lines === wanted.join('\n')
      ? []
      : [`${name} has in ${section}: ${lines}`];
  });
}

const withNoCase = (rules: readonly string[], cases: readonly RuleCases[]): readonly string[] =>
  rules
    .filter((rule) => !cases.some((one) => one.rule === rule))
    .map((rule) => `${rule} has no case`);

/** Each rule, and each fault of the loader, that has no case, and each case of no rule. */
function uncovered(cases: readonly RuleCases[], ontology: PlanningOntology): readonly string[] {
  const rules = [...ruleNames(ontology), ...PLAN_FILE_ERROR_NAMES];
  const covered = cases.map(({ rule }) => rule);
  return [
    ...withNoCase(rules, cases),
    ...covered
      .filter((rule, index) => !rules.includes(rule) || covered.indexOf(rule) !== index)
      .map((rule) => `${rule} is no rule, or has its cases in two places`),
  ];
}

/** Every case there is. */
export interface AllCases {
  readonly rules: readonly RuleCases[];
  readonly prints: readonly PrintCase[];
  /** The queries that the prints are made from. */
  readonly queries: AnswerQueries;
}

export interface CasesRun {
  /** How many sets were judged. */
  readonly sets: number;
  readonly rules: number;
  /** What is wrong, each as a line. */
  readonly wrong: readonly string[];
}

/** Judge the base set, then the sets of each rule, and then what is printed of some. */
async function judgeAll(
  { rules, prints, queries }: AllCases,
  ground: Ground,
  ontologies: Ontologies,
): Promise<readonly string[]> {
  const wrong = [...(await judge('The base set', [], [], ground, ontologies))];
  for (const one of rules) {
    wrong.push(...(await runRule(one, ground, ontologies)));
  }
  for (const print of prints) {
    wrong.push(...(await runPrint(print, ground, queries, ontologies)));
  }
  return wrong;
}

/**
 * Run the cases over the base set, which itself has to break no rule.
 *
 * @param only - the rules whose cases are run, in place of all the cases
 */
export async function runCases(
  all: AllCases,
  ground: Ground,
  only: readonly string[] = [],
): Promise<Result<CasesRun, CouldNotRunError>> {
  const ontologies = new Ontologies();
  const ontology = ontologies.of(ground.ontology);
  if (!ontology.ok) {
    return ontology;
  }
  const isAll = only.length === 0;
  const { rules, prints } = all;
  const chosen = isAll
    ? all
    : { ...all, rules: rules.filter(({ rule }) => only.includes(rule)), prints: [] };
  const lacking = isAll ? uncovered(rules, ontology.value) : withNoCase(only, chosen.rules);
  const ofRules = chosen.rules.reduce(
    (sum, { refused, twins }) => sum + refused.length + twins.length,
    0,
  );
  return ok({
    sets: 1 + ofRules + (isAll ? prints.length : 0),
    rules: chosen.rules.length,
    wrong: [...lacking, ...(await judgeAll(chosen, ground, ontologies))],
  });
}
