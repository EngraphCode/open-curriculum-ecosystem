/**
 * Cases: plans written to break a rule, or to break none, each beside what is
 * expected of it.
 *
 * Nothing here knows a tier or a rule. A case names the rules it breaks, and
 * the rules are data.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeEntries, typeSafeKeys } from '@oaknational/type-helpers';
import { z } from 'zod';

import { parseJsonTextResult } from '../core/json.js';
import { parseWithSchema } from '../core/schema-parse.js';
import type { PlanningOntology } from './build-graph.js';
import { checkPlans, type PlanFault } from './check-plans.js';
import { keyHeldTwice } from './key-held-twice.js';
import { placeName } from './places.js';
import type { CaseFiles } from './read-cases.js';
import { judgeNames, type PlanSet } from './read-roots.js';

const BreaksSchema = z
  .record(
    z.string().min(1),
    z.strictObject({
      severity: z.enum(['error', 'warning']),
      places: z.array(z.string().min(1)).min(1),
    }),
  )
  .refine((breaks) => typeSafeKeys(breaks).length > 0, {
    message: 'names no rule. Write "passes": true for a case that breaks none',
  });

/** `case.json`: what a case breaks, or that it breaks nothing. */
const ExpectationSchema = z
  .strictObject({
    /** The rows of the constraint record that the case proves, by number. */
    rows: z.array(z.int().positive()),
    breaks: BreaksSchema.optional(),
    passes: z.literal(true).optional(),
    /** The time that the rules are given, with its zone. */
    now: z.iso.datetime({ offset: true }).optional(),
    /** Plans of the base set that the case leaves out, as `<repository>/<path>`. */
    without: z.array(z.string().min(1)).optional(),
    /** Repositories that hold no plan. */
    repositories: z.array(z.string()).optional(),
  })
  .refine(({ breaks, passes }) => (breaks === undefined) !== (passes === undefined), {
    message: 'a case holds either "breaks" or "passes": true, and not both',
  });

type Expectation = z.output<typeof ExpectationSchema>;

/** What a run of cases is made of. */
export interface CaseRun {
  readonly cases: readonly CaseFiles[];
  /** The plans that each case is laid over, by path. */
  readonly base: PlanSet;
  readonly ontology: PlanningOntology;
}

/** What came of one case. A case with no mismatch is accepted. */
export interface CaseResult {
  readonly name: string;
  /** Each a sentence: a difference from what was expected, or why the case could not run. */
  readonly mismatches: readonly string[];
}

/** Why no case was run. */
export interface CaseRunError {
  readonly name: 'no-case';
  readonly message: string;
}

function readExpectation({ name, expectation }: CaseFiles): Result<Expectation, Error> {
  const label = `${name}/case.json`;
  const json = parseJsonTextResult(expectation, label);
  if (!json.ok) {
    return json;
  }
  const twice = keyHeldTwice(expectation);
  return twice === undefined
    ? parseWithSchema({ label, schema: ExpectationSchema, value: json.value })
    : err(new Error(`${label} holds the key "${twice}" twice`));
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

async function mismatchesOf(
  files: CaseFiles,
  { base, ontology }: CaseRun,
): Promise<readonly string[]> {
  const expectation = readExpectation(files);
  if (!expectation.ok) {
    return [expectation.error.message];
  }
  const plans = layOver(base, files, expectation.value);
  if (!plans.ok) {
    return [plans.error.message];
  }
  const checked = await checkPlans(plans.value, ontology, expectation.value.now);
  return checked.ok
    ? compare(expectedOf(expectation.value), checked.value.faults.map(asNamed))
    : [`${checked.error.name}: ${checked.error.message}`];
}

/**
 * Run every case, each by itself, over the base set.
 *
 * The rule, the severity and the place of each fault are compared, as sets. No
 * case at all is an error, since a run that proves nothing would read as one in
 * which everything held.
 */
export async function runCases(run: CaseRun): Promise<Result<readonly CaseResult[], CaseRunError>> {
  if (run.cases.length === 0) {
    return err({ name: 'no-case', message: 'There is no case to run.' });
  }
  const results: CaseResult[] = [];
  for (const files of run.cases) {
    results.push({ name: files.name, mismatches: await mismatchesOf(files, run) });
  }
  return ok(results);
}
