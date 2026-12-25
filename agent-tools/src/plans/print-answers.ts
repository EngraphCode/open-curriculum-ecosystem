/**
 * What the `plans` command prints of the answers, word for word.
 *
 * @packageDocumentation
 */

import type { PlanName } from './answer-rows.js';
import type { Answers, NobodyActing, NotReady, TakenWork } from './answers.js';
import type { Blocker } from './blocked-rows.js';
import { inOrder } from './in-order.js';
import type { MapNode } from './plan-map.js';
import { onOneLine, section } from './print.js';

/** A plan by its title and its place, or by its place alone where it has no title. */
const planText = ({ place, title }: PlanName): string =>
  title === undefined ? place : `${title} (${place})`;

/** An edge with no result breaks a rule, and is still what the work waits for. */
const withResult = (text: string, result: string | undefined): string =>
  result === undefined ? text : `${text}: ${result}`;

/** What is said of a blocked work plan, and where that stands among the lines under it. */
interface BlockerLine {
  readonly rank: number;
  readonly text: string;
  /** The place of the other plan, or the address where it has no place. */
  readonly other: string;
  readonly result: string;
}

const missing = (rank: number, text: string): BlockerLine => ({
  rank,
  text,
  other: '',
  result: '',
});

function blockerLine(blocker: Blocker): BlockerLine {
  switch (blocker.reason) {
    case 'no-criteria':
      return missing(1, 'has no criteria with their proofs');
    case 'no-estimate':
      return missing(2, 'has no estimate');
    case 'no-who-gains':
      return missing(3, 'has no Who gains');
    case 'not-agreed':
      return missing(4, 'no agreed plan above it lets it start');
    default:
      return edgeLine(blocker);
  }
}

/** What is said of an edge to another plan, on either side of the plan's name. */
const EDGE_WORDS = {
  ordering: { rank: 5, before: 'waits for', after: '' },
  stopped: { rank: 5, before: 'waits for', after: ', which was stopped' },
  conflict: { rank: 7, before: 'conflicts with', after: ', which is taken' },
} as const;

function edgeLine(
  blocker: Extract<Blocker, { address: string } | { other: PlanName }>,
): BlockerLine {
  if (blocker.reason === 'no-plan-here') {
    const { address } = blocker;
    return {
      rank: 5,
      text: `waits for ${address}, which is no plan here`,
      other: address,
      result: '',
    };
  }
  const { result } = blocker;
  if (blocker.reason === 'pull-request') {
    const { address } = blocker;
    const text = withResult(`waits for pull request ${address}`, result);
    return { rank: 6, text, other: address, result: result ?? '' };
  }
  const { rank, before, after } = EDGE_WORDS[blocker.reason];
  const text = withResult(`${before} ${planText(blocker.other)}${after}`, result);
  return { rank, text, other: blocker.other.place, result: result ?? '' };
}

/** What is said of a plan that nobody acts on. */
const ACTING_WORDS = {
  'ready-not-taken': 'has ready work and nothing taken',
  'nothing-moving': 'has open work, with nothing ready and nothing taken',
  'all-closed':
    'its work is all closed, and it is still live: close it, or write the work that is missing',
  'no-live-plan': 'is active and has no live delivery plan',
} as const;

/** A plan on a line of its own. */
const headOf = (plan: PlanName): string => onOneLine(`- ${planText(plan)}`);

const lineOf = (plan: PlanName, text: string): string => onOneLine(`- ${planText(plan)}: ${text}`);

/** What is said twice in the same words, as of a conflict that both plans state, is one line. */
const eachOnce = (lines: readonly string[]): readonly string[] => [...new Set(lines)];

/** By the sort of thing that blocks the work plan, then by the other plan, then by the result, one level in. */
function blockerLines(blockers: readonly Blocker[]): readonly string[] {
  const lines = blockers
    .map(blockerLine)
    .toSorted((a, b) => a.rank - b.rank || inOrder(a.other, b.other) || inOrder(a.result, b.result))
    .map(({ text }) => onOneLine(`  - ${text}`));
  return eachOnce(lines);
}

/** What is not ready, by the work plan's place. Its count is of the work plans, and not of the lines. */
function notReadySection(rows: readonly NotReady[]): readonly string[] {
  const lines = rows
    .toSorted((a, b) => inOrder(a.plan.place, b.plan.place))
    .flatMap(({ plan, blockers }) => [headOf(plan), ...blockerLines(blockers)]);
  return section('Not ready', lines, String(rows.length));
}

/** By the plan's place, then by the line. */
function linesByPlace(
  rows: readonly { readonly plan: PlanName; readonly text: string }[],
): readonly string[] {
  const lines = rows
    .map(({ plan, text }) => ({ place: plan.place, line: lineOf(plan, text) }))
    .toSorted((a, b) => inOrder(a.place, b.place) || inOrder(a.line, b.line))
    .map(({ line }) => line);
  return eachOnce(lines);
}

const actingLines = (rows: readonly NobodyActing[]): readonly string[] =>
  linesByPlace(rows.map(({ plan, why }) => ({ plan, text: ACTING_WORDS[why.reason] })));

const longAgoLines = (work: readonly TakenWork[]): readonly string[] =>
  linesByPlace(
    work.map(({ plan, detail }) => ({ plan, text: `taken by ${detail}, and not closed` })),
  );

/** By the work plan's place, one level in. */
function takenLines(work: readonly TakenWork[]): readonly string[] {
  const lines = work
    .toSorted((a, b) => inOrder(a.plan.place, b.plan.place) || inOrder(a.detail, b.detail))
    .map(({ plan, detail }) => `  ${lineOf(plan, 'taken by ' + detail)}`);
  return eachOnce(lines);
}

/** What is in progress. Its count is of the live delivery plans, and not of the lines. */
function inProgressSection({ live, apart }: Answers['inProgress']): readonly string[] {
  const underLive = live
    .toSorted((a, b) => inOrder(a.plan.place, b.plan.place))
    .flatMap(({ plan, notTaken, taken, closed, work }) => [
      lineOf(
        plan,
        `${String(notTaken)} not taken, ${String(taken)} taken, ${String(closed)} closed`,
      ),
      ...takenLines(work),
    ]);
  const underNone =
    apart.length === 0 ? [] : ['- Under no live delivery plan', ...takenLines(apart)];
  return section(
    'In progress',
    [...underLive, ...underNone],
    `${String(live.length)} live delivery plan${live.length === 1 ? '' : 's'}`,
  );
}

/** A plan and all that is under it, two spaces to a level. */
function nodeLines({ plan, under }: MapNode, indent: string): readonly string[] {
  return [indent + headOf(plan), ...under.flatMap((node) => nodeLines(node, `${indent}  `))];
}

const placesIn = ({ plan, under }: MapNode): readonly string[] => [
  plan.place,
  ...under.flatMap(placesIn),
];

/** The map. Its count is of the plans, and not of the lines. */
function mapSection({ initiatives, restoring }: Answers['map']): readonly string[] {
  const served = initiatives.flatMap((node) => nodeLines(node, ''));
  const restored = restoring.flatMap((node) => nodeLines(node, '  '));
  return section(
    'What serves what',
    [...served, ...(restored.length === 0 ? [] : ['- Restores', ...restored])],
    String(new Set([...initiatives, ...restoring].flatMap(placesIn)).size),
  );
}

/** The sections of the answers, each with its heading and its count as the first line. */
export interface AnswerSections {
  readonly inProgress: readonly string[];
  readonly takenLongAgo: readonly string[];
  readonly ready: readonly string[];
  readonly notReady: readonly string[];
  readonly nobodyActing: readonly string[];
  readonly map: readonly string[];
}

/** The answers, each section by itself. */
export function printAnswers(answers: Answers): AnswerSections {
  const { inProgress, takenLongAgo, ready, notReady, nobodyActing, map } = answers;
  return {
    inProgress: inProgressSection(inProgress),
    takenLongAgo: section('Taken long ago: ask', longAgoLines(takenLongAgo)),
    ready: section('Ready', ready.map(headOf)),
    notReady: notReadySection(notReady),
    nobodyActing: section('Stated with nobody acting', actingLines(nobodyActing)),
    map: mapSection(map),
  };
}
