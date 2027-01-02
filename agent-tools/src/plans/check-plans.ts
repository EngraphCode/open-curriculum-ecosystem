/**
 * Plans against the rules: the one way from text to a list of faults, which the
 * command prints and a case is compared with.
 *
 * @packageDocumentation
 */

import { literal, namedNode } from '@oaknational/graph-core/data-factory';
import type { Literal } from '@oaknational/graph-core/term';
import { check, type Finding, type GraphError } from '@oaknational/graph-validate';
import { ok, type Result } from '@oaknational/result';

import {
  buildGraph,
  ruleName,
  type PlanningGraph,
  type PlanningOntology,
  type RunSet,
} from './build-graph.js';
import { dataOf } from './main-facts.js';
import type { PlaceFinder } from './find-places.js';
import { inWords } from './in-words.js';
import { filesWithNoId, linkedWithLeftOut, outWhole, withoutUnread } from './linked-with-unread.js';
import { readGoalsThen } from './load-run.js';
import {
  doubtIn,
  followsFrom,
  partFindings,
  partReading,
  withLinkNowhere,
  type Doubt,
  type NotCertain,
  type Parted,
} from './not-certain.js';
import { fileOf, placeInFile, placesOf, type Place } from './places.js';
import type { NoTermError } from './run-facts.js';
import { faultsOfFiles, toLoaderFault, toUnreadFault, toUnreadOnMain } from './told-of-reading.js';
import { toldOnce, type OfReading } from './told-once.js';
import { rulesOverEveryPlan } from './rule-marks.js';
import { beginningOfId } from './uuid-v7.js';
import { XSD_DATE_TIME } from './vocabulary.js';
import { countOfFiles, withoutFiles } from './without-files.js';

/** One place where a plan breaks a rule, cannot be read, or passes a number that asks for a review. */
export interface PlanFault extends Place {
  /** The rule's name, or the name of the loader's error. */
  readonly rule: string;
  readonly message: string;
  /** The field that the rule or the loader names, where it names one. */
  readonly field?: string;
  /** The rule's query gave a row that it could not fill: the fault is in the query, and in no plan. */
  readonly notFilled?: true;
  /** It is of a file as main has it, and nothing is wrong in reading that of today. */
  readonly isOnMain?: true;
}

/** What the rules find and is certain, in its two kinds. */
export interface Found {
  /** The errors. They alone decide whether plans pass. */
  readonly faults: readonly PlanFault[];
  /** What asks for a review and refuses nothing, found by a rule whose severity is `sh:Warning`. */
  readonly toReview: readonly PlanFault[];
}

/** What a check of plans gives. */
export interface PlanCheck extends Found {
  /** What may follow from a file that could not be read whole. It decides nothing until that is mended. */
  readonly notCertain?: readonly NotCertain<PlanFault>[];
  /** False when no graph could be made of any of the files, so that no rule was run. */
  readonly rulesRan: boolean;
  /** Those of the errors that were found in reading the files, before any rule was run. */
  readonly ofReading?: readonly PlanFault[];
  /** Each file that is linked with one that could not be read whole, so that what the rules find in it may be wrong. */
  readonly linkedWithUnread?: readonly Place[];
  /** Each file with a fault that was read as far as it goes. What the rules find in it is not certain. */
  readonly readInPart?: readonly Place[];
  /** Each file with a fault that the rules were given nothing of. */
  readonly leftOutWhole?: readonly Place[];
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

/** One graph of all that can be read, and what is wrong with the files that it was made without. */
interface Built {
  readonly ofReading: readonly OfReading<PlanFault>[];
  /** The run with only the files that can be read. */
  readonly run: RunSet;
  /** None where a fault is told of no file that the run has, so that none can be left out. */
  readonly graph?: PlanningGraph;
}

/**
 * Make the graph of a run, and then with no more than can be read of each file that has a fault, until all
 * the others can be read. A plan whose link leads nowhere can itself be read, so it stays. Links are looked
 * up the first time alone, and after that there are fewer files to be read whole each time, so this ends.
 */
export async function buildFromReadable(
  run: RunSet,
  ontology: PlanningOntology,
  places: PlaceFinder,
  told: readonly OfReading<PlanFault>[],
): Promise<Result<Built, RulesError>> {
  const graph = await buildGraph(run, ontology, places);
  if (graph.ok) {
    return ok({ ofReading: told, run, graph: graph.value });
  }
  const faults = faultsOfFiles(graph.error);
  if (!faults.ok) {
    return faults;
  }
  const ofReading = [...told, ...faults.value.map(toLoaderFault)];
  const out = faults.value.filter(({ name }) => name !== 'links-nowhere');
  const rest = { ...withoutFiles(run, out), isPartOfSet: true };
  const isSame = run.isPartOfSet === true && countOfFiles(rest) === countOfFiles(run);
  return isSame ? ok({ ofReading, run }) : buildFromReadable(rest, ontology, places, ofReading);
}

/**
 * What is known to be wrong before anything is loaded: each file of today and of main that cannot be read. Goals whose
 * file of today cannot be read are left out as main has them too, so what is wrong with those there is told here.
 */
function toldFromTheStart(
  { unread = [], unreadOnMain = [], goals = [], goalsOnMain = [] }: RunSet,
  { terms }: Pick<PlanningOntology, 'terms'>,
): readonly OfReading<PlanFault>[] {
  const unreadToday = new Set(unread.map(fileOf));
  const leftOut = goalsOnMain.filter((file) => unreadToday.has(fileOf(file)));
  const then = readGoalsThen(leftOut, goals, terms);
  return [
    ...unread.map((file) => ({ fault: toUnreadFault(file) })),
    ...unreadOnMain.map(toUnreadOnMain),
    ...(then.ok ? [] : then.error.map(toLoaderFault)),
  ];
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

/**
 * Run the rules over a graph, and part what they find into what is certain and what may follow from a file that
 * could not be read whole. Nothing that they find is dropped.
 *
 * @param doubt - From which such files a finding may follow. By itself a graph tells only which were read in part.
 */
export async function findFaults(
  graph: PlanningGraph,
  { shapes, ruleQueries }: Pick<PlanningOntology, 'shapes' | 'ruleQueries'>,
  now?: string,
  doubt: Doubt = doubtIn(graph),
): Promise<Result<Parted<PlanFault>, RulesError>> {
  const found = await check({
    data: dataOf(graph),
    shapes,
    ruleQueries,
    values: now === undefined ? {} : valuesOfTime(now),
  });
  if (!found.ok) {
    return found;
  }
  const sourcesOf = followsFrom(graph, doubt);
  const told = found.value.flatMap((finding) =>
    toRuleFaults(finding, graph).map((fault) => ({
      fault,
      severity: finding.severity,
      mayFollowFrom: sourcesOf(finding, fault.place),
    })),
  );
  return ok(partFindings(told));
}

/**
 * Check plans against every rule of the ontology.
 *
 * What a rule finds is an error, or, where its severity is `sh:Warning`, a request for a review. A
 * rule whose query cannot be filled is always an error.
 *
 * A file that cannot be read is an error, one also where main has it so too, and the rules are run over
 * all the others, with what can be read of that one. What they find in such a file, and in each plan that is linked
 * with one or stands below it, may follow from what cannot be read. It is therefore told apart, as not certain.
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
  const told = toldFromTheStart(runSet, ontology);
  const built = await buildFromReadable(withoutUnread(runSet), ontology, places, told);
  if (!built.ok) {
    return built;
  }
  const { graph, run } = built.value;
  const allOfReading = toldOnce(built.value.ofReading);
  const withNoId = filesWithNoId(runSet, run);
  const { ofReading, notCertain } = partReading(allOfReading, withNoId);
  if (graph === undefined) {
    return ok({ rulesRan: false, faults: ofReading, ofReading, toReview: [], notCertain });
  }
  const linked = linkedWithLeftOut(runSet, run, graph);
  const nowhere = withLinkNowhere(allOfReading);
  const leftOutWhole = outWhole(runSet, run, graph);
  const overEveryPlan = rulesOverEveryPlan(ontology.terms);
  const doubt = doubtIn(graph, { linked, withNoId, nowhere, leftOutWhole, overEveryPlan });
  const found = await findFaults(graph, ontology, now, doubt);
  return found.ok
    ? ok({
        rulesRan: true,
        faults: [...ofReading, ...found.value.faults],
        ofReading,
        linkedWithUnread: linked,
        readInPart: (graph.inPart ?? []).map((file) => placeInFile(file, graph)),
        leftOutWhole,
        toReview: found.value.toReview,
        notCertain: [...notCertain, ...found.value.notCertain],
        graph,
      })
    : found;
}
