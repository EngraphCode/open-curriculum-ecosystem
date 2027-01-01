/**
 * The run of the cases: each rule is seen to refuse what it is for, or to ask for a review of it, and
 * to do neither for anything near it.
 *
 * @packageDocumentation
 */

import type { PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';

import { askAnswers, type AnswerQueries } from '../answer-queries.js';
import { checkPlans, type PlanCheck } from '../check-plans.js';
import type { CouldNotRunError } from '../command-result.js';
import { isListName, LIST_NAMES } from '../own-lists.js';
import { printAnswers } from '../print-answers.js';
import { NOTHING, notOfPages, otherwiseThan, type Wanted } from './case-differences.js';
import type { Change, PrintCase, RelationCases, RuleCases } from './case-form.js';
import { chooseCases, familiesOf, type Choice, type PlacedCases } from './choose-cases.js';
import { layCase, type Ground } from './lay-case.js';
import { putIdsOfFiles } from './case-text.js';
import { Ontologies } from './ontologies.js';
import { readMain } from './read-main.js';
import { judgeRelations } from './relation-cases.js';
import { judgeAlone } from './turtle/judge-alone.js';
import type { CasesRun, Judged, Share } from './share-cases.js';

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
  const { plans, places, ontology: files } = laid.value;
  const ontology = ontologies.of(files);
  if (!ontology.ok) {
    return err(ontology.error.message);
  }
  const main = await readMain(laid.value, ontology.value);
  if (!main.ok) {
    return main;
  }
  const checked = await checkPlans(
    { ...laid.value, main: main.value },
    ontology.value,
    places,
    ground.facts.now,
  );
  return checked.ok
    ? ok({ ...checked.value, laid: [...plans, ...laid.value.main] })
    : err(checked.error.message);
}

/** Lay one set and say, under its name, how what is found differs from what is wanted. */
async function judge(
  name: string,
  changes: readonly Change[],
  { faults, toReview, says }: Wanted,
  ground: Ground,
  ontologies: Ontologies,
): Promise<readonly string[]> {
  const checked = await checkSet(ground, changes, ontologies);
  if (!checked.ok) {
    return [`${name} cannot be run: ${checked.error}`];
  }
  const { laid, ...found } = checked.value;
  const withIdsOfFiles = (names: readonly string[]): readonly string[] =>
    names.map((one) => putIdsOfFiles(one, laid));
  const wanted = withIdsOfFiles(faults);
  const held = notOfPages(found.faults, wanted);
  const wrong = otherwiseThan(
    { faults: held, toReview: found.toReview },
    { faults: wanted, toReview: withIdsOfFiles(toReview), says },
  );
  return wrong.map((line) => `${name} ${line}`);
}

/** Say, under the name of a set, how what its rule finds by itself in the plans in Turtle differs from what is wanted. */
async function judgeInTurtle(
  name: string,
  rule: string,
  changes: readonly Change[],
  wanted: Wanted,
  ground: Ground,
  ontologies: Ontologies,
): Promise<readonly string[]> {
  const found = await judgeAlone(rule, changes, ground, ontologies);
  return found.ok
    ? otherwiseThan(found.value, wanted).map((line) => `${name} ${line}`)
    : [`${name} cannot be run: ${found.error}`];
}

/** Judges one set, and says as lines what is wrong with it. */
type Judge = () => Promise<readonly string[]>;

function judgesOfRule(
  { rule, inTurtle, refused, twins }: RuleCases,
  ground: Ground,
  ontologies: Ontologies,
): readonly Judge[] {
  const nameAt = (place: string): string => `${rule} at ${place}`;
  const judgeOne = async (
    name: string,
    changes: readonly Change[],
    wanted: Wanted,
  ): Promise<readonly string[]> =>
    inTurtle
      ? judgeInTurtle(name, rule, changes, wanted, ground, ontologies)
      : judge(name, changes, wanted, ground, ontologies);
  return [
    ...refused.map(({ at, asksAt, changes, also, alsoAsks, says }, index): Judge => {
      const wanted = {
        faults: [...at.map(nameAt), ...also],
        toReview: [...asksAt.map(nameAt), ...alsoAsks],
        says: Object.fromEntries(
          typeSafeEntries(says).map(([place, message]) => [nameAt(place), message]),
        ),
      };
      const name = `${rule}, refused ${String(index + 1)},`;
      return async () => judgeOne(name, changes, wanted);
    }),
    ...twins.map(({ changes, also }, index): Judge => {
      const name = `${rule}, twin ${String(index + 1)},`;
      return async () => judgeOne(name, changes, { ...NOTHING, faults: also });
    }),
  ];
}

/** Say how what is printed of a set differs from what the case says. */
async function runPrint(
  { says, changes, also, sections }: PrintCase,
  ground: Ground,
  queries: AnswerQueries,
  ontologies: Ontologies,
): Promise<readonly string[]> {
  const name = `The print in which ${says}`;
  const checked = await checkSet(ground, changes, ontologies);
  if (!checked.ok) {
    return [`${name} cannot be made: ${checked.error}`];
  }
  const { graph, toReview } = checked.value;
  const faults = notOfPages(checked.value.faults, also);
  const found = otherwiseThan({ faults, toReview }, { ...NOTHING, faults: also });
  if (found.length > 0 || graph === undefined) {
    return found.map((line) => `${name} ${line}`);
  }
  const answers = askAnswers(graph, queries, LIST_NAMES);
  if (!answers.ok) {
    return [`${name} cannot be made: ${answers.error.message}`];
  }
  const printed = printAnswers(answers.value.answers, []);
  const { lists } = answers.value;
  return typeSafeEntries(sections).flatMap(([section, wanted]) => {
    const own = isListName(section) ? (lists.get(section) ?? []) : printed[section];
    const lines = own.join('\n');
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
