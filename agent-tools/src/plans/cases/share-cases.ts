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
export const WHOLE: Share = { at: 0, of: 1 };

/** A part of a share, as a share of all the judges. The parts of a share are together that share. */
export const partOf = (share: Share, part: Share): Share => ({
  at: share.at + share.of * part.at,
  of: share.of * part.of,
});

/** Read a share as it is asked for: `0/4` is the first of four. */
export function readShare(text: string): Result<Share, string> {
  const [, at, of] = /^(\d+)\/(\d+)$/u.exec(text) ?? [];
  const share = { at: Number(at), of: Number(of) };
  return share.at < share.of
    ? ok(share)
    : err(`"${text}" is no share. The first of four is 0/4, and the last is 3/4.`);
}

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
type RunShare = (choice: Choice, share: Share) => Promise<Result<CasesRun, CouldNotRunError>>;

/** Runs a share of the cases, in as many parts as it likes. */
export type RunShares = (
  choice: Choice,
  share: Share,
  runShare: RunShare,
) => Promise<readonly Result<CasesRun, CouldNotRunError>[]>;

/** Run a share of the cases here, one after the other. */
export const runHere: RunShares = async (choice, share, runShare) => [
  await runShare(choice, share),
];

/** All that a share came to, with what is wrong in the order of the cases. */
export interface JoinedRun extends Pick<CasesRun, 'sets' | 'rules' | 'judges'> {
  /** How many of the judges are of this share. */
  readonly judged: number;
  readonly wrong: readonly string[];
}

/**
 * Put the parts of a share together. A place of the share that no part judged, or that two did, or a place
 * of another share, is an error, since a case would pass in silence. So is a share that has no place.
 */
export function joinShares(
  shares: readonly Result<CasesRun, CouldNotRunError>[],
  { at, of }: Share,
): Result<JoinedRun, CouldNotRunError> {
  const runs: CasesRun[] = [];
  for (const share of shares) {
    if (!share.ok) {
      return share;
    }
    runs.push(share.value);
  }
  const inOrder = runs.flatMap((run) => run.judged).toSorted((a, b) => a.place - b.place);
  const [first] = runs;
  if (first === undefined || inOrder.length === 0) {
    return err({
      name: 'defect',
      message: `The share ${String(at)}/${String(of)} has no case to judge.`,
    });
  }
  const { sets, rules, judges } = first;
  // Of every `of` places the share has one, from `at` on, up to the last place that there is.
  const isWhole =
    runs.every((run) => run.judges === judges) &&
    inOrder.length === Math.ceil((judges - at) / of) &&
    inOrder.every(({ place }, index) => place === at + index * of);
  return isWhole
    ? ok({
        sets,
        rules,
        judges,
        judged: inOrder.length,
        wrong: inOrder.flatMap(({ wrong }) => wrong),
      })
    : err({
        name: 'defect',
        message: `The share ${String(at)}/${String(of)} is not each of its cases once.`,
      });
}

/** What is said of cases that are all as they say. A share says that it is one, so that nobody takes it for all. */
export const inOrderSaid = (
  { sets, rules, judges, judged }: JoinedRun,
  { at, of }: Share,
): string => {
  const all = `${String(rules)} rules, ${String(sets)} sets of plans`;
  return of === 1
    ? `cases: OK (${all}).`
    : `cases, share ${String(at)}/${String(of)} alone: OK (${String(judged)} of ${String(judges)} checks. All the shares: ${all}).`;
};
