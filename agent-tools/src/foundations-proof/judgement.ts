/**
 * How a batch of timings of a Capability Foundations element is judged.
 *
 * The element is timed against the expression a caller would write by hand in
 * its place. One process can settle at one speed and the next at another, so no
 * judgement rests on one process: each side's processes are pooled before one
 * side is divided by the other.
 *
 * The line is the machine's own systematic uncertainty, the limit, which the run
 * is given. A ratio beyond it, either way, is a difference the machine shows; a
 * ratio within it, the limit included, is no difference this machine can show.
 * No tighter line is drawn: a batch's own scatter cannot narrow what the machine
 * can tell apart. It can widen it: a batch whose side and its own copy differ by
 * more than the limit has shown the limit too small for itself, and judges
 * nothing. A criterion whose line lies inside the limit cannot be judged
 * on the machine at all.
 */

/** The sides of a batch. Each is run from files of its own. */
export const ARMS = ['element', 'element-copy', 'by-hand', 'by-hand-copy', 'planted'] as const;

/** One side of a batch. */
export type Arm = (typeof ARMS)[number];

/** One figure a process, in nanoseconds a call, for each side. */
export type BatchTimes = Readonly<Record<Arm, readonly number[]>>;

/** A process this many times slower than the batch's fastest is counted as slow. */
const SLOW_PROCESS_RATIO = 1.15;

/** The three things a ratio can say on a machine. */
export type Verdict =
  'faster-beyond-the-limit' | 'slower-beyond-the-limit' | 'no-difference-this-machine-can-show';

/** What a criterion comes to on a machine: a verdict on its ratio, or why there is none. */
export type CriterionAnswer =
  | {
      readonly judgeable: true;
      readonly line: number;
      readonly ratio: number;
      readonly verdict: Verdict;
    }
  | { readonly judgeable: false; readonly line: number; readonly reason: string };

/** What a batch is judged against. */
export interface JudgementTerms {
  /** The machine's systematic uncertainty, as a fraction: 0.05 is five per cent. */
  readonly limit: number;
  /** How much more work the planted side does than the expression by hand, as a fraction. */
  readonly plantedLine: number;
}

/** The control: its planted size, its measured ratio, and whether the run saw it beyond the limit. */
interface Control {
  readonly plantedLine: number;
  readonly ratio: number;
  readonly seen: boolean;
}

/** The figures a batch reports, judged or not. */
interface BatchFigures {
  /** The element's time over the expression's by hand, each side pooled. */
  readonly ratio: number;
  /** The limit the batch was read against. */
  readonly limit: number;
  /**
   * The wider of the two gaps between a side and its own copy. Beyond the limit,
   * it shows the limit too small for the batch, which then judges nothing.
   */
  readonly copyGap: number;
  readonly control: Control;
  /** How many processes of each side ran slow. */
  readonly slowProcesses: Readonly<Record<Arm, number>>;
}

/**
 * The verdict on one batch, and the figures it rests on. A batch whose control
 * was not seen, or whose copies differ by more than the limit, judges nothing,
 * and says why.
 */
export type Judgement = BatchFigures &
  (
    | { readonly judged: true; readonly verdict: Verdict }
    | { readonly judged: false; readonly reason: string }
  );

/**
 * The order in which the sides run in one round. Each round starts one side
 * later, so every side takes every position equally often when the number of
 * rounds, which is the number of processes of each side, is a multiple of the
 * number of sides.
 *
 * @param round - The round's number, from 0.
 * @returns Every side once.
 */
export function orderOfRound(round: number): readonly Arm[] {
  const start = round % ARMS.length;
  return [...ARMS.slice(start), ...ARMS.slice(0, start)];
}

/**
 * Read a ratio against a machine's limit.
 *
 * @param ratio - One time over another.
 * @param limit - The machine's systematic uncertainty, as a fraction.
 * @returns Slower or faster where the ratio lies beyond the limit, and no
 * difference this machine can show where it lies within it, the limit included.
 */
export function verdictOf(ratio: number, limit: number): Verdict {
  if (ratio > 1 + limit) {
    return 'slower-beyond-the-limit';
  }
  if (ratio < 1 - limit) {
    return 'faster-beyond-the-limit';
  }
  return 'no-difference-this-machine-can-show';
}

function percent(fraction: number): string {
  return `${String(fraction * 100)}%`;
}

/**
 * Judge a criterion: a difference of a stated size, the line, that a ratio is
 * to show or not.
 *
 * @param line - The criterion's difference, as a fraction.
 * @param ratio - The ratio measured.
 * @param limit - The machine's systematic uncertainty, as a fraction.
 * @returns The ratio's verdict, or, where the line lies inside the limit or on
 * it, that the criterion cannot be judged on this machine.
 */
export function judgeCriterion(line: number, ratio: number, limit: number): CriterionAnswer {
  if (line <= limit) {
    return {
      judgeable: false,
      line,
      reason: `the line, ${percent(line)}, lies inside this machine's limit of ${percent(limit)}: it cannot be judged here`,
    };
  }
  return { judgeable: true, line, ratio, verdict: verdictOf(ratio, limit) };
}

function mean(figures: readonly number[]): number {
  return figures.reduce((sum, figure) => sum + figure, 0) / figures.length;
}

/** How far apart two copies of one thing are, whichever came out slower. */
function gapBetweenCopies(one: readonly number[], other: readonly number[]): number {
  const [first, second] = [mean(one), mean(other)];
  return Math.max(first, second) / Math.min(first, second) - 1;
}

function countSlow(times: BatchTimes): BatchFigures['slowProcesses'] {
  const limit = Math.min(...ARMS.flatMap((arm) => times[arm])) * SLOW_PROCESS_RATIO;
  const slowOf = (arm: Arm): number => times[arm].filter((figure) => figure > limit).length;
  return {
    element: slowOf('element'),
    'element-copy': slowOf('element-copy'),
    'by-hand': slowOf('by-hand'),
    'by-hand-copy': slowOf('by-hand-copy'),
    planted: slowOf('planted'),
  };
}

/** Why a batch whose control was not seen judges nothing. */
function unseen(control: Control, limit: number): string {
  const planted = `the control, planted ${percent(control.plantedLine)} slower`;
  if (control.plantedLine <= limit) {
    return `${planted}, lies inside this machine's limit of ${percent(limit)}, so it cannot be seen`;
  }
  return `${planted}, measured a ratio of ${String(control.ratio)}, which this machine cannot tell from no difference at its limit of ${percent(limit)}`;
}

/** Why a batch whose copies lie farther apart than the limit judges nothing. */
function apart(copyGap: number, limit: number): string {
  return `the two copies of one side differ by ${percent(copyGap)}, more than this machine's stated limit of ${percent(limit)}, so the limit is too small for this batch`;
}

/** Every cause a batch judges nothing for, the copies first: none where it judges. */
function causesOfNothing(figures: BatchFigures): readonly string[] {
  return [
    ...(figures.copyGap > figures.limit ? [apart(figures.copyGap, figures.limit)] : []),
    ...(figures.control.seen ? [] : [unseen(figures.control, figures.limit)]),
  ];
}

/**
 * Judge one batch against the machine's limit. The control is planted beyond
 * the limit; where the batch does not see it there, the batch judges nothing.
 * Where a side and its own copy differ by more than the limit, the batch has
 * shown the limit too small for itself, and judges nothing.
 *
 * @param times - Every side's figures, at least one each, each above zero.
 * @param terms - The machine's limit, and the control's line.
 * @returns The verdict and the figures it rests on, or why there is no verdict.
 */
export function judge(times: BatchTimes, terms: JudgementTerms): Judgement {
  const byHand = mean([...times['by-hand'], ...times['by-hand-copy']]);
  const ratio = mean([...times.element, ...times['element-copy']]) / byHand;
  const controlRatio = mean(times.planted) / byHand;
  const answer = judgeCriterion(terms.plantedLine, controlRatio, terms.limit);
  const control: Control = {
    plantedLine: terms.plantedLine,
    ratio: controlRatio,
    seen: answer.judgeable && answer.verdict === 'slower-beyond-the-limit',
  };
  const figures: BatchFigures = {
    ratio,
    limit: terms.limit,
    copyGap: Math.max(
      gapBetweenCopies(times.element, times['element-copy']),
      gapBetweenCopies(times['by-hand'], times['by-hand-copy']),
    ),
    control,
    slowProcesses: countSlow(times),
  };
  const causes = causesOfNothing(figures);
  return causes.length === 0
    ? { judged: true, verdict: verdictOf(ratio, terms.limit), ...figures }
    : { judged: false, reason: `${causes.join('; ')}: this batch judges nothing`, ...figures };
}
