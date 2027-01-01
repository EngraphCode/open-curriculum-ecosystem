/**
 * Plans against the rules: the one way from text to a list of faults, which the
 * command prints and a case is compared with.
 *
 * @packageDocumentation
 */

import { literal, namedNode } from '@oaknational/graph-core/data-factory';
import type { Literal } from '@oaknational/graph-core/term';
import { check, type Finding, type GraphError } from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';

import {
  buildGraph,
  ruleName,
  type GraphFault,
  type PlanningGraph,
  type PlanningOntology,
  type RunSet,
} from './build-graph.js';
import { dataOf } from './main-facts.js';
import type { PlaceFinder } from './find-places.js';
import { inWords } from './in-words.js';
import { fileOf, placesOf, type Place } from './places.js';
import type { NoTermError } from './run-facts.js';
import { beginningOfId } from './uuid-v7.js';
import { XSD_DATE_TIME } from './vocabulary.js';

/** One place where a plan breaks a rule, cannot be read, or passes a number that asks for a review. */
export interface PlanFault extends Place {
  /** The rule's name, or the name of the loader's error. */
  readonly rule: string;
  readonly message: string;
  /** The field that the rule or the loader names, where it names one. */
  readonly field?: string;
  /** The rule's query gave a row that it could not fill: the fault is in the query, and in no plan. */
  readonly notFilled?: true;
}

/** What the rules find, in its two kinds. */
export interface Found {
  /** The errors. They alone decide whether plans pass. */
  readonly faults: readonly PlanFault[];
  /** What asks for a review and refuses nothing, found by a rule whose severity is `sh:Warning`. */
  readonly toReview: readonly PlanFault[];
}

/** What a check of plans gives. */
export interface PlanCheck extends Found {
  /** False when a file could not be read, so that no rule was run. */
  readonly rulesRan: boolean;
  /** What the rules ran over. None when no rule was run. */
  readonly graph?: PlanningGraph;
}

/** The rules, the context or a repository's name cannot be used, which is no fault of a plan. */
export interface RulesError {
  readonly name:
    GraphError['name'] | 'bad-context' | 'bad-repository' | 'bad-relation' | NoTermError['name'];
  readonly message: string;
  readonly cause?: Error;
}

/** Said after an id that is missing or wrong. The loader cannot say it, since it knows nothing of the command. */
const HOW_TO_WRITE_AN_ID =
  'Write `id: new` there and run `pnpm agent-tools:plans --stamp` with the same roots, which writes one. If the stamp refuses the file, mend first what it names, such as an `at` that is a date and has no time.';

/** The faults of files that could not be read, or the one that belongs to no file. */
function toLoaderFaults(errors: readonly GraphFault[]): Result<readonly PlanFault[], RulesError> {
  const faults: PlanFault[] = [];
  for (const error of errors) {
    if (
      error.name === 'bad-context' ||
      error.name === 'bad-repository' ||
      error.name === 'bad-relation' ||
      error.name === 'no-term'
    ) {
      return err(error);
    }
    const { name, message, key } = error;
    const fault = {
      place: fileOf(error),
      rule: name,
      message: name === 'bad-id' ? `${message} ${HOW_TO_WRITE_AN_ID}` : message,
    } as const;
    faults.push(key === undefined ? fault : { ...fault, field: key });
  }
  return ok(faults);
}

function toRuleFaults(finding: Finding, graph: PlanningGraph): readonly PlanFault[] {
  const { path, notFilled } = finding;
  const message = inWords(finding.message, graph);
  const rule = ruleName(finding.rule);
  // A property for which a plan has no word is nothing that its author can look for.
  const word = path === undefined ? undefined : graph.words.get(path);
  const field = word === undefined ? {} : { field: word };
  return placesOf(finding.subject, graph).map((place) => ({
    rule,
    message,
    ...field,
    ...(notFilled && { notFilled }),
    ...place,
  }));
}

/** What a rule may ask of the time: the time itself, and how an id begins that is made then. */
export const valuesOfTime = (now: string): Readonly<Record<'now' | 'newestId', Literal>> => ({
  now: literal(now, namedNode(XSD_DATE_TIME)),
  newestId: literal(beginningOfId(Date.parse(now))),
});

/** Run the rules over a graph. */
export async function findFaults(
  graph: PlanningGraph,
  { shapes, ruleQueries }: Pick<PlanningOntology, 'shapes' | 'ruleQueries'>,
  now?: string,
): Promise<Result<Found, RulesError>> {
  const found = await check({
    data: dataOf(graph),
    shapes,
    ruleQueries,
    values: now === undefined ? {} : valuesOfTime(now),
  });
  if (!found.ok) {
    return found;
  }
  const ofKind = (kind: Finding['severity']): readonly PlanFault[] =>
    found.value
      .filter(({ severity }) => severity === kind)
      .flatMap((finding) => toRuleFaults(finding, graph));
  return ok({ faults: ofKind('error'), toReview: ofKind('warning') });
}

/**
 * Check plans against every rule of the ontology.
 *
 * What a rule finds is an error, or, where its severity is `sh:Warning`, a request for a review. A
 * rule whose query cannot be filled is always an error.
 *
 * A file that cannot be read stops the rules from running, since a rule that
 * looks at several plans would then judge a part of them.
 *
 * @param places - Where the places that the plans name are looked for.
 * @param now - The time that a rule may ask for, as an `xsd:dateTime`. A rule
 *   that asks and is given none is refused.
 */
export async function checkPlans(
  runSet: RunSet,
  ontology: PlanningOntology,
  places: PlaceFinder,
  now?: string,
): Promise<Result<PlanCheck, RulesError>> {
  const graph = await buildGraph(runSet, ontology, places);
  if (!graph.ok) {
    const faults = toLoaderFaults(graph.error);
    return faults.ok ? ok({ rulesRan: false, faults: faults.value, toReview: [] }) : faults;
  }
  const found = await findFaults(graph.value, ontology, now);
  return found.ok ? ok({ rulesRan: true, ...found.value, graph: graph.value }) : found;
}
