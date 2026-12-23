/**
 * What the `plans` command prints of the answers, word for word.
 *
 * @packageDocumentation
 */

import type { Blocker, PlanName } from './answer-rows.js';
import type { Answers, NobodyActing, NotReady } from './answers.js';
import { inOrder } from './in-order.js';
import type { MapNode } from './plan-map.js';
import { onOneLine, section } from './print.js';

/** A plan by its title and its place, or by its place alone where it has no title. */
const planText = ({ place, title }: PlanName): string =>
  title === undefined ? place : `${title} (${place})`;

/** An edge with no result breaks a rule, and is still what the work waits for. */
const withResult = (text: string, result: string | undefined): string =>
  result === undefined ? text : `${text}: ${result}`;

/** What is said of a blocked work plan, and where that stands among the lines of the same one. */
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
      return missing(4, 'nothing above it is agreed');
    default:
      return edgeLine(blocker);
  }
}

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
  const { place } = blocker.other;
  const plan = planText(blocker.other);
  return blocker.reason === 'ordering'
    ? { rank: 5, text: withResult(`waits for ${plan}`, result), other: place, result: result ?? '' }
    : {
        rank: 7,
        text: withResult(`conflicts with ${plan}, which is taken`, result),
        other: place,
        result: result ?? '',
      };
}

function actingText(why: NobodyActing['why']): string {
  switch (why.reason) {
    case 'stale':
      return `taken by ${why.detail}, and not closed`;
    case 'ready-not-taken':
      return 'has ready work and nothing taken';
    case 'nothing-moving':
      return 'has open work, with nothing ready and nothing taken';
    default:
      return 'is active and has no live delivery plan';
  }
}

const lineOf = (plan: PlanName, text: string): string => onOneLine(`- ${planText(plan)}: ${text}`);

/** What is said twice in the same words, as of a conflict that both plans state, is one line. */
const eachOnce = (lines: readonly string[]): readonly string[] => [...new Set(lines)];

/** By the work plan's place, then by what blocks it, then by the other plan, then by the result. */
function notReadyLines(rows: readonly NotReady[]): readonly string[] {
  const lines = rows
    .map(({ plan, blocker }) => ({ plan, ...blockerLine(blocker) }))
    .toSorted(
      (a, b) =>
        inOrder(a.plan.place, b.plan.place) ||
        a.rank - b.rank ||
        inOrder(a.other, b.other) ||
        inOrder(a.result, b.result),
    )
    .map(({ plan, text }) => lineOf(plan, text));
  return eachOnce(lines);
}

function actingLines(rows: readonly NobodyActing[]): readonly string[] {
  const lines = rows
    .map(({ plan, why }) => ({ place: plan.place, line: lineOf(plan, actingText(why)) }))
    .toSorted((a, b) => inOrder(a.place, b.place) || inOrder(a.line, b.line))
    .map(({ line }) => line);
  return eachOnce(lines);
}

/** A plan and all that is under it, two spaces to a level. */
function nodeLines({ plan, under }: MapNode, indent: string): readonly string[] {
  return [
    indent + onOneLine(`- ${planText(plan)}`),
    ...under.flatMap((node) => nodeLines(node, `${indent}  `)),
  ];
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
    new Set([...initiatives, ...restoring].flatMap(placesIn)).size,
  );
}

/** The sections of the answers, each with its heading and its count as the first line. */
export interface AnswerSections {
  readonly ready: readonly string[];
  readonly notReady: readonly string[];
  readonly nobodyActing: readonly string[];
  readonly waiting: readonly string[];
  readonly map: readonly string[];
}

/** The answers, each section by itself. */
export function printAnswers(answers: Answers): AnswerSections {
  const { ready, notReady, nobodyActing, waiting, map } = answers;
  const readyLines = ready.map((plan) => onOneLine(`- ${planText(plan)}`));
  return {
    ready: section('Ready', readyLines),
    notReady: section('Not ready', notReadyLines(notReady)),
    nobodyActing: section('Stated with nobody acting', actingLines(nobodyActing)),
    waiting: section('Waiting on work elsewhere', notReadyLines(waiting)),
    map: mapSection(map),
  };
}
