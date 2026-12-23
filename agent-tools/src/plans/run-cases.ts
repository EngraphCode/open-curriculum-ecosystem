/**
 * Cases: plans written to break a rule, or to break none, each beside what is
 * expected of it.
 *
 * Nothing here knows a tier or a rule. A case names the rules it breaks, and
 * the rules are data.
 *
 * @packageDocumentation
 */

import { err, map, mapErr, ok, type Result } from '@oaknational/result';
import { typeSafeEntries } from '@oaknational/type-helpers';

import { readOntology, type PlanningOntology } from './build-graph.js';
import { checkPlans, type PlanCheck, type PlanFault } from './check-plans.js';
import { ExpectationSchema, type Expectation } from './expectation.js';
import { placeName } from './places.js';
import { comparePrints, sectionsOf } from './prints.js';
import type { CaseFiles } from './read-case.js';
import { readJson } from './read-json.js';
import { judgeNames, type PlanSet } from './read-roots.js';

/** What a run of cases is made of. */
export interface CaseRun {
  readonly cases: readonly CaseFiles[];
  /** The plans that each case is laid over, by path. */
  readonly base: PlanSet;
  readonly ontology: PlanningOntology;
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

const fileOf = (plan: { readonly repository: string; readonly path: string }): string =>
  `${plan.repository}/${plan.path}`;

/** Lay a case over the base set. A name that leaves nothing out is a mistake in the case. */
function layOver(
  base: PlanSet,
  own: CaseFiles,
  { without = [], repositories = [] }: Expectation,
): Result<PlanSet, Error> {
  const names = judgeNames(repositories);
  if (!names.ok) {
    return err(new Error(`"repositories": ${names.error.message}`));
  }
  const plans = new Map(base.plans.map((plan) => [fileOf(plan), plan]));
  for (const file of without) {
    if (!plans.delete(file)) {
      return err(new Error(`"without" names ${file}, which is not in the base set`));
    }
  }
  for (const plan of own.plans) {
    plans.set(fileOf(plan), plan);
  }
  return ok({
    plans: [...plans.values()],
    repositories: [...new Set([...base.repositories, ...own.repositories, ...repositories])],
  });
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

/** Add the data of a case's `extra.ttl` to the terms, which the rules see beside the plans. */
function withExtra(
  { name, extra }: CaseFiles,
  ontology: PlanningOntology,
): Result<PlanningOntology, Error> {
  if (extra === undefined) {
    return ok(ontology);
  }
  const read = readOntology({
    context: { path: 'context.jsonld', text: ontology.context },
    terms: [{ path: `${name}/extra.ttl`, text: extra }],
    shapes: [],
    ruleQueries: [],
  });
  return map(
    mapErr(read, (error) => new Error(`${error.name}: ${error.message}`)),
    ({ terms }) => ({ ...ontology, terms: [...ontology.terms, ...terms] }),
  );
}

async function checkCase(
  files: CaseFiles,
  expectation: Expectation,
  { base, ontology }: CaseRun,
): Promise<Result<PlanCheck, Error>> {
  const plans = layOver(base, files, expectation);
  if (!plans.ok) {
    return plans;
  }
  const own = withExtra(files, ontology);
  if (!own.ok) {
    return own;
  }
  const checked = await checkPlans(plans.value, own.value, expectation.now);
  return mapErr(checked, ({ name, message }) => new Error(`${name}: ${message}`));
}

async function runCase(files: CaseFiles, run: CaseRun): Promise<CaseResult> {
  const { name, prints = [] } = files;
  const expectation = readJson(`${name}/case.json`, files.expectation, ExpectationSchema);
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
    ...comparePrints(prints, sectionsOf(checked.value)),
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
