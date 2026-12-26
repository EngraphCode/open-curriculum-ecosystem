/**
 * What the `plans` command prints of the answers, word for word.
 *
 * @packageDocumentation
 */

import type { BlockedRow, LivePlan, PlanName, UnwrittenProof } from './answer-rows.js';
import type { Answers, MapNode, NobodyActing, NotReady } from './answers.js';
import { inOrder } from './in-order.js';
import { onOneLine, section } from './print.js';

const planText = ({ place, title }: PlanName): string => `${title} (${place})`;

const headOf = (plan: PlanName): string => onOneLine(`- ${planText(plan)}`);

const lineOf = (plan: PlanName, text: string): string => onOneLine(`- ${planText(plan)}: ${text}`);

const REASON_WORDS = {
  waits: 'waits for',
  conflicts: 'cannot run beside',
} as const;

const ACTING_WORDS = {
  'nothing-ready': 'has open work, and none of it is ready',
  'all-ended': 'its work has all ended, and it is still live',
  'no-live-plan': 'is active and has no live delivery plan',
} as const;

const countOf = (nodes: readonly MapNode[]): number =>
  nodes.reduce((count, { under }) => count + 1 + countOf(under), 0);

const progressLine = ({ plan, open, done, stopped }: LivePlan): string =>
  lineOf(plan, `${String(open)} open, ${String(done)} done, ${String(stopped)} stopped`);

const blockerLine = ({ reason, other }: BlockedRow): string =>
  onOneLine(`  - ${REASON_WORDS[reason]} ${planText(other)}`);

const notReadyLines = ({ plan, blockers }: NotReady): readonly string[] => [
  headOf(plan),
  ...blockers.map(blockerLine),
];

const actingLine = ({ plan, why }: NobodyActing): string => lineOf(plan, ACTING_WORDS[why]);

const unwrittenLine = ({ plan, file, kind, criterion }: UnwrittenProof): string =>
  lineOf(
    plan,
    file === undefined
      ? `the \`${kind}\` of "${criterion}" names no file in \`runs\` yet`
      : `it is proved by \`${file}\`, which is not there`,
  );

/** A plan and all that stands under it, two spaces to a level. */
function nodeLines({ plan, state, under }: MapNode, indent: string): readonly string[] {
  const line = state === undefined ? headOf(plan) : lineOf(plan, state);
  return [indent + line, ...under.flatMap((node) => nodeLines(node, `${indent}  `))];
}

/** The sections of the answers, each with its heading and its count as the first line. */
export interface AnswerSections {
  readonly inProgress: readonly string[];
  readonly ready: readonly string[];
  readonly notReady: readonly string[];
  readonly nobodyActing: readonly string[];
  readonly unwrittenProofs: readonly string[];
  readonly map: readonly string[];
}

/** The answers, each section by itself. */
export function printAnswers(answers: Answers): AnswerSections {
  const { inProgress, ready, notReady, nobodyActing, unwrittenProofs, map } = answers;
  return {
    inProgress: section('In progress', inProgress.map(progressLine).toSorted(inOrder)),
    ready: section('Ready', ready.map(headOf)),
    notReady: section('Not ready', notReady.flatMap(notReadyLines), String(notReady.length)),
    nobodyActing: section(
      'Stated with nobody acting',
      nobodyActing.map(actingLine).toSorted(inOrder),
    ),
    unwrittenProofs: section(
      'Proofs that nobody writes yet',
      unwrittenProofs.map(unwrittenLine).toSorted(inOrder),
    ),
    map: section(
      'What serves what',
      map.flatMap((node) => nodeLines(node, '')),
      String(countOf(map)),
    ),
  };
}
