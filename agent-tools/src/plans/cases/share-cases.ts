/**
 * The cases in shares, so that several threads can judge them side by side, and the shares as one again.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import type { CouldNotRunError } from '../command-result.js';
import type { Choice } from './choose-cases.js';

/** One share of the judges: of every `of` of them, the one at `at`. */
export interface Share {
  readonly at: number;
  readonly of: number;
}

/** The one share that is all of them. */
const WHOLE: Share = { at: 0, of: 1 };

const judged = z.strictObject({
  /** The place of the judge among them all. */
  place: z.number().int(),
  /** What is wrong, each as a line. */
  wrong: z.array(z.string()).readonly(),
});

export type Judged = Readonly<z.output<typeof judged>>;

const casesRun = z.strictObject({
  /** How many sets there are in all the shares. */
  sets: z.number().int(),
  rules: z.number().int(),
  /** How many judges there are in all the shares. */
  judges: z.number().int(),
  judged: z.array(judged).readonly(),
});

/** What the run of one share gives. */
export type CasesRun = Readonly<z.output<typeof casesRun>>;

/** What a thread is told: which cases are run, and which share of them is its own. */
export const shareAsked = z.strictObject({
  choice: z.strictObject({
    rules: z.array(z.string()).readonly(),
    families: z.array(z.string()).readonly(),
  }),
  share: z.strictObject({ at: z.number().int(), of: z.number().int() }),
});

/** What a thread answers: its share judged, or why it could not be. */
export const shareAnswered = z.union([
  z.strictObject({ ok: z.literal(true), value: casesRun }),
  z.strictObject({
    ok: z.literal(false),
    error: z.strictObject({ name: z.string(), message: z.string() }),
  }),
]);

/** Runs one share of the cases. */
export type RunShare = (
  choice: Choice,
  share: Share,
) => Promise<Result<CasesRun, CouldNotRunError>>;

/** Runs every share of the cases. */
export type RunShares = (
  choice: Choice,
  runShare: RunShare,
) => Promise<readonly Result<CasesRun, CouldNotRunError>[]>;

/** Run all the cases here, one after the other. */
export const runHere: RunShares = async (choice, runShare) => [await runShare(choice, WHOLE)];

/** All that the cases came to, with what is wrong in the order of the cases. */
export interface WholeRun extends Pick<CasesRun, 'sets' | 'rules'> {
  readonly wrong: readonly string[];
}

/** Put the shares together. A set that no share judged, or that two did, is an error, since it would pass in silence. */
export function joinShares(
  shares: readonly Result<CasesRun, CouldNotRunError>[],
): Result<WholeRun, CouldNotRunError> {
  const runs: CasesRun[] = [];
  for (const share of shares) {
    if (!share.ok) {
      return share;
    }
    runs.push(share.value);
  }
  const inOrder = runs.flatMap((run) => run.judged).toSorted((a, b) => a.place - b.place);
  const [first] = runs;
  const isWhole =
    runs.every(({ judges }) => judges === inOrder.length) &&
    inOrder.every(({ place }, at) => place === at);
  return first === undefined || !isWhole
    ? err({ name: 'defect', message: 'The shares of the cases are not each case once.' })
    : ok({ sets: first.sets, rules: first.rules, wrong: inOrder.flatMap(({ wrong }) => wrong) });
}
