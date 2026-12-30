/**
 * The pieces of work that a report of the alignment check names, and which of them are drift.
 *
 * @packageDocumentation
 */

/** A piece of work that does not serve the goal in hand, as the report has it. */
interface DriftPiece {
  readonly what: string;
  /** What the report says that it serves: `none`, `cannot be told`, or another goal. */
  readonly serves: string;
  /** Where the report saw it; empty where it does not say. */
  readonly seenIn: string;
}

const SEEN_IN = '. Seen in ';

/** The mark before a piece. The Reporter's form has `- `, but a model that wrote another names drift too. */
const PIECE_MARK = /^\s*(?:[-*•]|\d+\.)\s+(?=\S)/u;

/** The verdict that at least one piece is drift. */
const DRIFT_VERDICT = /^\**Verdict:\** \**(?<verdict>drifting|off course)\b/imu;

/**
 * What a piece serves. A colon stands before it and a mark, a bracket or the line's end after it, so that
 * a description such as `the count: none left` is not taken for it.
 */
const SERVES = /: (?<serves>goal (?<goal>\d+)|none|cannot be told)(?=[.;:,]|\s\(|$)/gu;

/** What follows the words on what a piece serves where a reason is given. The reason may name any goal. */
const REASON = ', since ';

/**
 * The pieces of a report that are drift.
 *
 * @param goalInHand - The number of the goal in hand; without one, a piece that serves any goal is no drift.
 * @remarks
 * Where a line can be read in two ways, or holds no word on what the piece serves, it counts as drift: a
 * needless answer costs a minute, and drift that is passed over costs hours. So does the verdict itself,
 * where it says that there is drift and no piece shows it.
 */
export function driftIn(report: string, goalInHand: number | undefined): readonly DriftPiece[] {
  const pieces = report
    .split('\n')
    .filter((line) => PIECE_MARK.test(line))
    .flatMap((line) => driftOf(line.replace(PIECE_MARK, '').trim(), goalInHand));
  const verdict = DRIFT_VERDICT.exec(report)?.groups?.verdict;
  return pieces.length > 0 || verdict === undefined
    ? pieces
    : [{ what: `The verdict "${verdict}"`, serves: 'cannot be told', seenIn: '' }];
}

function driftOf(line: string, goalInHand: number | undefined): readonly DriftPiece[] {
  const seenAt = line.lastIndexOf(SEEN_IN);
  const piece = seenAt === -1 ? line : line.slice(0, seenAt);
  const seenIn = seenAt === -1 ? '' : line.slice(seenAt + SEEN_IN.length).replace(/\.$/u, '');
  const found = [...piece.matchAll(SERVES)];
  const reasoned = found.findIndex((one) => piece.startsWith(REASON, one.index + one[0].length));
  const said = reasoned === -1 ? found : found.slice(0, reasoned + 1);
  const [first] = said;
  if (first === undefined) {
    return [{ what: piece, serves: 'cannot be told', seenIn }];
  }
  const drift = said.find(({ groups }) => !isInHand(groups?.goal, goalInHand));
  return drift === undefined
    ? []
    : [{ what: piece.slice(0, first.index), serves: drift.groups?.serves ?? 'none', seenIn }];
}

/** Whether what a piece serves is the goal in hand, or any goal where none is in hand. */
function isInHand(goal: string | undefined, goalInHand: number | undefined): boolean {
  return goal !== undefined && (goalInHand === undefined || Number(goal) === goalInHand);
}
