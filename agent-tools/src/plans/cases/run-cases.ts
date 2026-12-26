/**
 * The run of the cases: each rule is seen to refuse what it is for, and nothing near it.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';

import { readOntology, type PlanningOntology } from '../build-graph.js';
import { askAnswers, type AnswerQueries } from '../answer-queries.js';
import { checkPlans, type PlanCheck, type PlanFault } from '../check-plans.js';
import type { CouldNotRunError } from '../command-result.js';
import { inOrder } from '../in-order.js';
import { printAnswers } from '../print-answers.js';
import type { OntologyFiles } from '../read-ontology.js';
import type { Change, PrintCase, RelationCases, RuleCases } from './case-form.js';
import { chooseCases, familiesOf, type Choice, type PlacedCases } from './choose-cases.js';
import { layCase, type Ground } from './lay-case.js';
import { readMain } from './read-main.js';
import { judgeRelations } from './relation-cases.js';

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
  const laid = await layCase(ground, changes, (files) => ontologies.of(files));
  if (!laid.ok) {
    return laid;
  }
  const { plans, records, repositories, registers, lists, places, ontology: files } = laid.value;
  const ontology = ontologies.of(files);
  if (!ontology.ok) {
    return err(ontology.error.message);
  }
  const main = await readMain(laid.value, ontology.value);
  if (!main.ok) {
    return main;
  }
  const checked = await checkPlans(
    { plans, records, repositories, registers, lists, main: main.value },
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

/** What a set has to be refused for, and what the messages have to hold. */
interface Wanted {
  readonly faults: readonly string[];
  /** For a fault, by its name, its message. */
  readonly says: Readonly<Record<string, string>>;
}

const NOTHING: Wanted = { faults: [], says: {} };

/** Each message that is not as the case has it, as a line. */
const saidOtherwise = (faults: readonly PlanFault[], says: Wanted['says']): readonly string[] =>
  typeSafeEntries(says).flatMap(([name, wanted]) =>
    faults
      .filter((fault) => nameOf(fault) === name && fault.message !== wanted)
      .map(({ message }) => `is told by ${name}: ${message}`),
  );

/** Lay one set and say, under its name, how what is refused differs from what is wanted. */
async function judge(
  name: string,
  changes: readonly Change[],
  { faults, says }: Wanted,
  ground: Ground,
  ontologies: Ontologies,
): Promise<readonly string[]> {
  const checked = await checkSet(ground, changes, ontologies);
  const wrong = checked.ok
    ? [
        ...differences(new Set(checked.value.faults.map(nameOf)), new Set(faults)),
        ...saidOtherwise(checked.value.faults, says),
      ]
    : [`cannot be run: ${checked.error}`];
  return wrong.map((line) => `${name} ${line}`);
}

async function runRule(
  { rule, refused, twins }: RuleCases,
  ground: Ground,
  ontologies: Ontologies,
): Promise<readonly string[]> {
  const wrong: string[] = [];
  for (const [index, { at, changes, also, says }] of refused.entries()) {
    const nameAt = (place: string): string => `${rule} at ${place}`;
    const wanted = {
      faults: [...at.map(nameAt), ...also],
      says: Object.fromEntries(
        typeSafeEntries(says).map(([place, message]) => [nameAt(place), message]),
      ),
    };
    const name = `${rule}, refused ${String(index + 1)},`;
    wrong.push(...(await judge(name, changes, wanted, ground, ontologies)));
  }
  for (const [index, changes] of twins.entries()) {
    const name = `${rule}, twin ${String(index + 1)},`;
    wrong.push(...(await judge(name, changes, NOTHING, ground, ontologies)));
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

/** Every case there is. */
export interface AllCases {
  readonly rules: readonly PlacedCases[];
  readonly relations: readonly RelationCases[];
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
  const wrong = [...(await judge('The base set', [], NOTHING, ground, ontologies))];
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
 * @param choice - the rules and the families whose cases are run, in place of all the cases
 */
export async function runCases(
  all: AllCases,
  ground: Ground,
  choice: Choice,
): Promise<Result<CasesRun, CouldNotRunError>> {
  const ontologies = new Ontologies();
  const ontology = ontologies.of(ground.ontology);
  if (!ontology.ok) {
    return ontology;
  }
  const families = familiesOf(ground.ontology, ontology.value);
  if (!families.ok) {
    return families;
  }
  const { cases, wrong } = chooseCases(all.rules, choice, ontology.value, families.value);
  const isAll = choice.rules.length === 0 && choice.families.length === 0;
  const relations = isAll ? all.relations : [];
  const chosen = { ...all, rules: cases, prints: isAll ? all.prints : [], relations };
  const ofRules = cases.reduce((sum, { refused, twins }) => sum + refused.length + twins.length, 0);
  return ok({
    sets: 1 + ofRules + chosen.prints.length + relations.flatMap(({ sets }) => sets).length,
    rules: cases.length,
    wrong: [
      ...wrong,
      ...(await judgeAll(chosen, ground, ontologies)),
      ...(isAll
        ? await judgeRelations(relations, ontology.value, ground.facts.ids, async (changes) =>
            checkSet(ground, changes, ontologies),
          )
        : []),
    ],
  });
}
