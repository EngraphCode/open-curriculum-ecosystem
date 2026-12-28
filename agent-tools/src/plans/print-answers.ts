/**
 * What the `plans` command prints of the answers, word for word.
 *
 * @packageDocumentation
 */

import type {
  BlockedRow,
  RequestRow,
  UnwrittenProof,
  WithoutAgreement,
  YieldedPlan,
} from './answer-rows.js';
import type { Answers, AnswersUnderErrors, MapNode, NobodyActing, NotReady } from './answers.js';
import { inOrder } from './in-order.js';
import type { ExtraPlace, LivePlan } from './live-plan-rows.js';
import { headOf, lineOf, LIST_UNDER_ERRORS, notReadLines, planText } from './plan-line.js';
import { onOneLine, section } from './print.js';

const REASON_WORDS = {
  waits: 'waits for',
  conflicts: 'cannot run beside',
} as const;

const ACTING_WORDS = {
  'nothing-ready': 'has open work, and none of it is ready',
  'all-ended': 'its work has all ended, and it is still live',
  'no-live-plan': 'is active and has no live delivery plan',
} as const;

const YIELDED_WORDS =
  'has yielded its live place to upkeep, and takes it back when that has ended. No program judges whether it was the lowest in the order of those that were live';

const YIELDED_ALONE_WORDS =
  'has yielded its live place, and this run reads one repository alone. The plan of upkeep that took the place may be in another, so only a run that reads all the repositories of the project can refuse this';

const countOf = (nodes: readonly MapNode[]): number =>
  nodes.reduce((count, { under }) => count + 1 + countOf(under), 0);

/** How many live delivery plans there may be in the ordinary places, as `cap-live-in-all` holds. */
const ORDINARY_PLACES = 3;

/** Who has the extra place is said with its reason and its end, since people judge whether they are true. */
function extraPlaceWords(extra: ExtraPlace | undefined): string {
  if (extra === undefined) {
    return '';
  }
  const { because, until, isReadAlone, taken } = extra;
  const free =
    isReadAlone && taken < ORDINARY_PLACES
      ? ` An ordinary place seems free: ${String(taken)} of the ${String(ORDINARY_PLACES)} are taken here. This run reads one repository alone, and others may hold live plans, so only a run that reads all the repositories of the project can refuse this`
      : '';
  return `. It has the extra place. Because: "${because}" Until: "${until}"${free}`;
}

const progressLine = ({ plan, open, done, stopped, extraPlace }: LivePlan): string =>
  lineOf(
    plan,
    `${String(open)} open, ${String(done)} done, ${String(stopped)} stopped${extraPlaceWords(extraPlace)}`,
  );

const blockerLine = ({ reason, other }: BlockedRow): string =>
  onOneLine(`  - ${REASON_WORDS[reason]} ${planText(other)}`);

const notReadyLines = ({ plan, blockers }: NotReady): readonly string[] => [
  headOf(plan),
  ...blockers.map(blockerLine),
];

const actingLine = ({ plan, why }: NobodyActing): string => lineOf(plan, ACTING_WORDS[why]);

const yieldedLine = ({ plan, isReadAlone }: YieldedPlan): string =>
  lineOf(plan, isReadAlone ? YIELDED_ALONE_WORDS : YIELDED_WORDS);

const unwrittenLine = ({ plan, file, kind, criterion }: UnwrittenProof): string =>
  lineOf(
    plan,
    file === undefined
      ? `the \`${kind}\` of "${criterion}" names no file in \`runs\` yet`
      : `it is proved by \`${file}\`, which is not there`,
  );

const withoutAgreementLine = ({ plan, kind, state, thing, isCovered }: WithoutAgreement): string =>
  lineOf(
    plan,
    `${kind}, ${state}. It restores ${planText(thing)}${isCovered ? ', under the agreement to that' : ''}`,
  );

/** A number of things, with the verb that it takes. */
const some = (count: number, one: string, more: string): string =>
  `${String(count)} ${count === 1 ? one : more}`;

/**
 * The requests of one register in one line: first how many no plan that was read names, or only
 * plans that were dropped, since a list of them all would hide every other answer.
 */
function requestsLine(repository: string, requests: readonly RequestRow[]): string {
  const having = (word: string): readonly RequestRow[] =>
    requests.filter(({ standing }) => standing === word);
  const open = having('open');
  const unnamed = some(open.filter(({ isNamed }) => !isNamed).length, 'is', 'are');
  const forAll = some(having('holds for all work').length, 'holds', 'hold');
  const settled = some(having('settled').length, 'is', 'are');
  return onOneLine(
    `- ${repository}: of the ${String(open.length)} open, ${unnamed} named by no plan that was read, or only by plans that were stopped or retired. Of the others, ${forAll} for all work and ${settled} settled`,
  );
}

/**
 * A line for each register, and one for the folders that were not read. Where none has a request
 * there is no section, since none may have been read.
 */
function requestsSection(
  requests: readonly RequestRow[],
  leftOut: readonly string[],
): readonly string[] {
  const repositories = [...new Set(requests.map(({ repository }) => repository))].toSorted(inOrder);
  const lines = repositories.map((name) =>
    requestsLine(
      name,
      requests.filter(({ repository }) => repository === name),
    ),
  );
  return lines.length === 0
    ? []
    : [...section('Requests', lines, String(requests.length)), ...notReadLines(leftOut)];
}

const NOT_LOOKED_UP = 'Requests that could not be looked up, since no register was read';

/** What is known of the requests. */
type RequestAnswers = Omit<AnswersUnderErrors, 'withoutAgreement'>;

/** The sections on the requests, each empty where there is nothing to say. */
const printRequests = (
  { requests, requestsNotLookedUp: unknown }: RequestAnswers,
  leftOut: readonly string[],
): Record<keyof RequestAnswers, readonly string[]> => ({
  requests: requestsSection(requests, leftOut),
  requestsNotLookedUp:
    unknown.length === 0
      ? []
      : section(NOT_LOOKED_UP, unknown.map(({ plan, id }) => lineOf(plan, id)).toSorted(inOrder)),
});

const withoutAgreementSection = (upkeep: readonly WithoutAgreement[]): readonly string[] =>
  section('Goes ahead without an agreement of its own', upkeep.map(withoutAgreementLine));

/** The sections that stand under errors. */
export const printUnderErrors = (
  { withoutAgreement, ...requests }: AnswersUnderErrors,
  leftOut: readonly string[],
): Record<keyof AnswersUnderErrors, readonly string[]> => ({
  ...printRequests(requests, leftOut),
  withoutAgreement: [...withoutAgreementSection(withoutAgreement), LIST_UNDER_ERRORS],
});

/** A plan and all that stands under it, two spaces to a level. */
function nodeLines({ plan, state, under }: MapNode, indent: string): readonly string[] {
  const line = state === undefined ? headOf(plan) : lineOf(plan, state);
  return [indent + line, ...under.flatMap((node) => nodeLines(node, `${indent}  `))];
}

/** The sections of the answers, each with its heading and its count as the first line. */
export interface AnswerSections {
  /** Empty where no register has a request. */
  readonly requests: readonly string[];
  /** Empty where each could be looked up. */
  readonly requestsNotLookedUp: readonly string[];
  readonly inProgress: readonly string[];
  readonly ready: readonly string[];
  readonly notReady: readonly string[];
  readonly nobodyActing: readonly string[];
  readonly yielded: readonly string[];
  readonly unwrittenProofs: readonly string[];
  /** What the Coordinator and the reviewer look at, since no program can tell a repair from new work. */
  readonly withoutAgreement: readonly string[];
  readonly map: readonly string[];
}

/**
 * The answers, each section by itself.
 *
 * @param leftOut - the folders of plans that were not read, for the count of the requests
 */
export function printAnswers(answers: Answers, leftOut: readonly string[]): AnswerSections {
  const {
    requests,
    requestsNotLookedUp,
    inProgress,
    ready,
    notReady,
    nobodyActing,
    yielded,
    unwrittenProofs,
    withoutAgreement,
    map,
  } = answers;
  return {
    ...printRequests({ requests, requestsNotLookedUp }, leftOut),
    inProgress: section('In progress', inProgress.map(progressLine).toSorted(inOrder)),
    ready: section('Ready', ready.map(headOf)),
    notReady: section('Not ready', notReady.flatMap(notReadyLines), String(notReady.length)),
    nobodyActing: section(
      'Stated with nobody acting',
      nobodyActing.map(actingLine).toSorted(inOrder),
    ),
    yielded: section('Yielded', yielded.map(yieldedLine)),
    unwrittenProofs: section(
      'Proofs that nobody writes yet',
      unwrittenProofs.map(unwrittenLine).toSorted(inOrder),
    ),
    withoutAgreement: withoutAgreementSection(withoutAgreement),
    map: section(
      'What serves what',
      map.flatMap((node) => nodeLines(node, '')),
      String(countOf(map)),
    ),
  };
}
