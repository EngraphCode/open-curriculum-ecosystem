/**
 * Cases: plans written to break a rule, or to break none, each beside what is
 * expected of it.
 *
 * Nothing here knows a tier or a rule. A case names the rules it breaks, and
 * the rules are data.
 *
 * @packageDocumentation
 */

import { err, mapErr, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';

import { askAnswers, type AnswerQueries } from './answer-queries.js';
import { checkPlans, type PlanCheck, type PlanFault } from './check-plans.js';
import type { Expectation } from './expectation.js';
import { layCase, readExpectation, type CaseGround } from './lay-case.js';
import { placeName } from './places.js';
import { printAnswers, type AnswerSections } from './print-answers.js';
import { comparePrints, expectsAnswer, sectionsOf } from './prints.js';
import type { CaseFiles } from './read-case.js';

/** What a run of cases is made of. */
export interface CaseRun extends CaseGround {
  readonly cases: readonly CaseFiles[];
  /** Asked for each case that holds a print of an answer. */
  readonly answerQueries?: AnswerQueries;
}

/** A rule that a case broke, wherever it did. */
export type BrokenRule = Pick<PlanFault, 'rule' | 'severity'>;

/** What came of one case. A case with no mismatch is accepted. */
export interface CaseResult {
  readonly name: string;
  /** Each a sentence: a difference from what was expected, or why the case could not run. */
  readonly mismatches: readonly string[];
  /** The rows that the case says it proves, none when its `case.json` cannot be read. */
  readonly rows: readonly number[];
  /** What the rules found. An error of the loader is no rule, and is not here. */
  readonly found: readonly BrokenRule[];
}

/** Why no case was run. */
export interface CaseRunError {
  readonly name: 'no-case';
  readonly message: string;
}

/** A fault as a case names it. */
type Breach = Pick<PlanFault, 'rule' | 'severity' | 'place'>;

const nameOf = ({ rule, severity, place }: Breach): string => `${rule} (${severity}) at ${place}`;

const asNamed = (fault: PlanFault): Breach => ({ ...fault, place: placeName(fault) });

function expectedOf({ breaks }: Expectation): readonly Breach[] {
  return breaks === undefined
    ? []
    : typeSafeEntries(breaks).flatMap(([rule, { severity, places }]) =>
        places.map((place) => ({ rule, severity, place })),
      );
}

/** What was expected and not found, and what was found and not expected, as sets. */
function compare(expected: readonly Breach[], found: readonly Breach[]): readonly string[] {
  const wanted = new Set(expected.map(nameOf));
  const seen = new Set(found.map(nameOf));
  return [
    ...[...wanted]
      .filter((name) => !seen.has(name))
      .map((name) => `expected and not found: ${name}`),
    ...[...seen]
      .filter((name) => !wanted.has(name))
      .map((name) => `found and not expected: ${name}`),
  ];
}

async function checkCase(
  files: CaseFiles,
  expectation: Expectation,
  ground: CaseGround,
): Promise<Result<PlanCheck, Error>> {
  const laid = layCase(files, expectation, ground);
  if (!laid.ok) {
    return laid;
  }
  const checked = await checkPlans(laid.value.plans, laid.value.ontology, expectation.now);
  return mapErr(checked, (cause) => new Error(`${cause.name}: ${cause.message}`, { cause }));
}

/** A row that a query could not fill is a fault in the rule, so no case can expect it. */
function notFilledOf(faults: readonly PlanFault[]): readonly string[] {
  return faults
    .filter(({ notFilled }) => notFilled === true)
    .map(
      ({ rule, message }) => `the query of the rule ${rule} is at fault, and no plan: ${message}`,
    );
}

/** The answers over the plans of a case, at its own time, or nothing where the command gives none. */
function answersFor(
  { name }: CaseFiles,
  { now }: Expectation,
  { graph }: PlanCheck,
  queries: AnswerQueries | undefined,
): Result<AnswerSections | undefined, string> {
  if (graph === undefined || queries === undefined) {
    return ok(undefined);
  }
  if (now === undefined) {
    return err(`${name}/case.json has no "now", and the answers are given at a time`);
  }
  const answers = askAnswers(graph, queries, now);
  return answers.ok
    ? ok(printAnswers(answers.value))
    : err(`${answers.error.name}: ${answers.error.message}`);
}

/** Each difference between the prints that a case holds and what is printed of it. */
function printMismatches(
  files: CaseFiles,
  expectation: Expectation,
  checked: PlanCheck,
  { answerQueries }: CaseRun,
): readonly string[] {
  const { prints = [] } = files;
  const queries = expectsAnswer(prints) ? answerQueries : undefined;
  const answers = answersFor(files, expectation, checked, queries);
  return answers.ok ? comparePrints(prints, sectionsOf(checked, answers.value)) : [answers.error];
}

async function runCase(files: CaseFiles, run: CaseRun): Promise<CaseResult> {
  const { name } = files;
  const expectation = readExpectation(files);
  if (!expectation.ok) {
    return { name, mismatches: [expectation.error.message], rows: [], found: [] };
  }
  const { rows } = expectation.value;
  const checked = await checkCase(files, expectation.value, run);
  if (!checked.ok) {
    return { name, mismatches: [checked.error.message], rows, found: [] };
  }
  const { rulesRan, faults } = checked.value;
  const mismatches = [
    ...compare(expectedOf(expectation.value), faults.map(asNamed)),
    ...notFilledOf(faults),
    ...printMismatches(files, expectation.value, checked.value, run),
  ];
  const found = rulesRan ? faults.map(({ rule, severity }) => ({ rule, severity })) : [];
  return { name, mismatches, rows, found };
}

/**
 * Run every case, each by itself, over the base set.
 *
 * The rule, the severity and the place of each fault are compared, as sets, and
 * each expected print of the case with what is printed. No
 * case at all is an error, since a run that proves nothing would read as one in
 * which everything held.
 *
 * It is handed no file system: everything is read before the first case is judged.
 * `validators/planning-ontology/planning-run-reads.ts` depends on that, since it
 * finds what the run reads with no case judged.
 */
export async function runCases(run: CaseRun): Promise<Result<readonly CaseResult[], CaseRunError>> {
  if (run.cases.length === 0) {
    return err({ name: 'no-case', message: 'There is no case to run.' });
  }
  const results: CaseResult[] = [];
  for (const files of run.cases) {
    results.push(await runCase(files, run));
  }
  return ok(results);
}
