/**
 * The run of the cases: each rule is seen to refuse what it is for, and nothing near it.
 *
 * @packageDocumentation
 */

import type { PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';

import { askAnswers, type AnswerQueries } from '../answer-queries.js';
import { checkPlans, type PlanCheck, type PlanFault } from '../check-plans.js';
import type { CouldNotRunError } from '../command-result.js';
import { inOrder } from '../in-order.js';
import { isListName, LIST_NAMES } from '../own-lists.js';
import { printAnswers } from '../print-answers.js';
import type { Change, PrintCase, RelationCases, RuleCases } from './case-form.js';
import { chooseCases, familiesOf, type Choice, type PlacedCases } from './choose-cases.js';
import { layCase, type Ground } from './lay-case.js';
import { putIdsOfFiles } from './case-text.js';
import { Ontologies } from './ontologies.js';
import { readMain } from './read-main.js';
import { judgeRelations } from './relation-cases.js';
import type { CasesRun, Judged, Share } from './share-cases.js';
import { wayUpDiffers } from './way-up-case.js';

const nameOf = ({ rule, place }: PlanFault): string => `${rule} at ${place}`;

/** What a check found, and the plans of the set as they were stamped, those of main after those of today. */
interface CheckedSet extends PlanCheck {
  readonly laid: readonly PlanText[];
}

/** Lay a set and check it, or say why it cannot be. */
async function checkSet(
  ground: Ground,
  changes: readonly Change[],
  ontologies: Ontologies,
): Promise<Result<CheckedSet, string>> {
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
  return checked.ok
    ? ok({ ...checked.value, laid: [...plans, ...laid.value.main] })
    : err(checked.error.message);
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
  if (!checked.ok) {
    return [`${name} cannot be run: ${checked.error}`];
  }
  const { faults: found, laid } = checked.value;
  const wanted = faults.map((fault) => putIdsOfFiles(fault, laid));
  const wrong = [
    ...differences(new Set(found.map(nameOf)), new Set(wanted)),
    ...saidOtherwise(found, says),
  ];
  return wrong.map((line) => `${name} ${line}`);
}

/** Judges one set, and says as lines what is wrong with it. */
type Judge = () => Promise<readonly string[]>;

function judgesOfRule(
  { rule, refused, twins }: RuleCases,
  ground: Ground,
  ontologies: Ontologies,
): readonly Judge[] {
  const nameAt = (place: string): string => `${rule} at ${place}`;
  return [
    ...refused.map(({ at, changes, also, says }, index): Judge => {
      const wanted = {
        faults: [...at.map(nameAt), ...also],
        says: Object.fromEntries(
          typeSafeEntries(says).map(([place, message]) => [nameAt(place), message]),
        ),
      };
      const name = `${rule}, refused ${String(index + 1)},`;
      return async () => judge(name, changes, wanted, ground, ontologies);
    }),
    ...twins.map((changes, index): Judge => {
      const name = `${rule}, twin ${String(index + 1)},`;
      return async () => judge(name, changes, NOTHING, ground, ontologies);
    }),
  ];
}

/** Say how what is printed of a set differs from what the case says. */
async function runPrint(
  { says, changes, sections, up }: PrintCase,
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
  const answers = askAnswers(graph, queries, LIST_NAMES);
  if (!answers.ok) {
    return [`${name} cannot be made: ${answers.error.message}`];
  }
  const printed = printAnswers(answers.value.answers, []);
  const { lists } = answers.value;
  const others = typeSafeEntries(sections).flatMap(([section, wanted]) => {
    const own = isListName(section) ? (lists.get(section) ?? []) : printed[section];
    const lines = own.join('\n');
    return wanted === undefined || lines === wanted.join('\n')
      ? []
      : [`${name} has in ${section}: ${lines}`];
  });
  return [...others, ...wayUpDiffers(name, up, graph, queries)];
}

/** Every case there is. */
export interface AllCases {
  readonly rules: readonly PlacedCases[];
  readonly relations: readonly RelationCases[];
  readonly prints: readonly PrintCase[];
  /** The queries that the prints are made from. */
  readonly queries: AnswerQueries;
}

/** The judges of the base set, then of the sets of each rule, and then of what is printed of some. */
const judgesOf = (
  { rules, prints, queries }: AllCases,
  ground: Ground,
  ontologies: Ontologies,
): readonly Judge[] => [
  async () => judge('The base set', [], NOTHING, ground, ontologies),
  ...rules.flatMap((one) => judgesOfRule(one, ground, ontologies)),
  ...prints.map((print) => async () => runPrint(print, ground, queries, ontologies)),
];

/** Run the judges of one share, each with its place among them all. */
async function judgeShare(
  judges: readonly Judge[],
  { at, of }: Share,
): Promise<CasesRun['judged']> {
  const judged: Judged[] = [];
  for (const [place, judgeOne] of judges.entries()) {
    if (place % of === at) {
      judged.push({ place, wrong: await judgeOne() });
    }
  }
  return judged;
}

/**
 * Run the cases over the base set, which itself has to break no rule.
 *
 * @param choice - the rules and the families whose cases are run, in place of all the cases
 * @param share - the part of the sets that is judged here
 */
export async function runCases(
  all: AllCases,
  ground: Ground,
  choice: Choice,
  share: Share,
): Promise<Result<CasesRun, CouldNotRunError>> {
  const ontologies = new Ontologies(ground.ontology);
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
  const judges = [
    async () => wrong,
    ...judgesOf(chosen, ground, ontologies),
    async () =>
      isAll
        ? judgeRelations(relations, ontology.value, ground.facts.ids, async (changes) =>
            checkSet(ground, changes, ontologies),
          )
        : [],
  ];
  return ok({
    sets: 1 + ofRules + chosen.prints.length + relations.flatMap(({ sets }) => sets).length,
    rules: cases.length,
    judges: judges.length,
    judged: await judgeShare(judges, share),
  });
}
