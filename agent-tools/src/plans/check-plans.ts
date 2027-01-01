/**
 * Plans against the rules: the one way from text to a list of faults, which the
 * command prints and a case is compared with.
 *
 * @packageDocumentation
 */

import { literal, namedNode } from '@oaknational/graph-core/data-factory';
import type { Literal } from '@oaknational/graph-core/term';
import type { FileFault } from '@oaknational/graph-ingest/front-matter';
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
import type { GoalFault } from './goals/read-goals.js';
import { inWords } from './in-words.js';
import { linkedWithLeftOut, withoutUnread } from './linked-with-unread.js';
import { fileOf, placesOf, type Place } from './places.js';
import type { NoTermError } from './run-facts.js';
import { toldOnce, type OfReading } from './told-once.js';
import type { UnreadIn } from './unread.js';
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
  /** False when no graph could be made of any of the files, so that no rule was run. */
  readonly rulesRan: boolean;
  /** Those of the errors that were found in reading the files, before any rule was run. */
  readonly ofReading?: readonly PlanFault[];
  /** Each file that is linked with one that could not be read, so that what the rules find in it may be wrong. */
  readonly linkedWithUnread?: readonly Place[];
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
  'Take one from `pnpm agent-tools:plans --ids 1`, which prints a new one.';

/** A fault that belongs to one file, and not to the whole run. */
type FaultOfFile = FileFault | GoalFault;

/** The faults of files, or the one that belongs to no file. */
function faultsOfFiles(errors: readonly GraphFault[]): Result<readonly FaultOfFile[], RulesError> {
  const faults: FaultOfFile[] = [];
  for (const error of errors) {
    if (
      error.name === 'bad-context' ||
      error.name === 'bad-repository' ||
      error.name === 'bad-relation' ||
      error.name === 'no-term'
    ) {
      return err(error);
    }
    faults.push(error);
  }
  return ok(faults);
}

/** What is said of a file by what loads it. */
function toLoaderFault(error: FaultOfFile): OfReading<PlanFault> {
  const { name, message, key } = error;
  const place = fileOf(error);
  const fault = {
    place,
    rule: name,
    message: name === 'bad-id' ? `${message} ${HOW_TO_WRITE_AN_ID}` : message,
  };
  return {
    fault: key === undefined ? fault : { ...fault, field: key },
    ...('isOnMain' in error && { placeNowOfMain: place }),
  };
}

/** What is said of a file that is no plan as it stands. */
const toUnreadFault = ({ error: { name, message }, ...file }: UnreadIn): PlanFault => ({
  place: fileOf(file),
  rule: name,
  message,
});

/** The same for a file of main, with where that file is today. */
const toUnreadOnMain = (file: UnreadIn): OfReading<PlanFault> => ({
  fault: toUnreadFault(file),
  placeNowOfMain: fileOf({ ...file, path: file.pathNow ?? file.path }),
});

/** One graph of all that can be read, and what is wrong with the files that it was made without. */
interface Built {
  readonly ofReading: readonly OfReading<PlanFault>[];
  /** The run with only the files that can be read. */
  readonly run: RunSet;
  /** None where a fault is told of no file that the run has, so that none can be left out. */
  readonly graph?: PlanningGraph;
}

/**
 * Make the graph of a run, and then without each file that has a fault, until all that are left can
 * be read. A plan whose link leads nowhere can itself be read, so it stays. Links are looked up the first
 * time alone, and after that there are fewer files each time, so this ends.
 */
async function buildFromReadable(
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
 * A file that cannot be read is an error, one also where main has it so too, and the rules are run over
 * all the others. A rule that looks at several plans then judges a part of them, so an error of another
 * plan may follow from that file. Each plan that is linked with one, or stands below it, is therefore named.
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
  const { unread = [], unreadOnMain = [] } = runSet;
  const told = [
    ...unread.map((file) => ({ fault: toUnreadFault(file) })),
    ...unreadOnMain.map(toUnreadOnMain),
  ];
  const built = await buildFromReadable(withoutUnread(runSet), ontology, places, told);
  if (!built.ok) {
    return built;
  }
  const { graph } = built.value;
  const ofReading = toldOnce(built.value.ofReading);
  if (graph === undefined) {
    return ok({ rulesRan: false, faults: ofReading, ofReading, toReview: [] });
  }
  const found = await findFaults(graph, ontology, now);
  return found.ok
    ? ok({
        rulesRan: true,
        faults: [...ofReading, ...found.value.faults],
        ofReading,
        linkedWithUnread: linkedWithLeftOut(runSet, built.value.run, graph),
        toReview: found.value.toReview,
        graph,
      })
    : found;
}
