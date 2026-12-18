/**
 * What a timing run is given, what it writes, and what may be done with two runs.
 *
 * Every run names its machine and carries that machine's systematic
 * uncertainty, an estimate the run is given and never defaults. Figures from
 * different machines are never set side by side, so two runs are compared only
 * where every fact of their machines is the same.
 */
import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { ARMS } from './judgement.js';
import type { Judgement, Verdict } from './judgement.js';

/** The machine a run was made on: the name and the estimate it was given, and what it read of the host. */
export interface Machine {
  readonly name: string;
  /** The machine's systematic uncertainty, as a fraction, as estimated for it. */
  readonly estimatedSystematicUncertainty: number;
  readonly cpu: string;
  readonly cores: number;
  readonly arch: string;
  readonly platform: string;
  readonly memoryBytes: number;
}

/** What a timing run's first line says: what was run, at which commit, with which Node, on which machine. */
export interface RunHeader {
  readonly command: readonly string[];
  readonly commit: string;
  readonly uncommittedChanges: boolean;
  readonly node: string;
  readonly machine: Machine;
}

/** What a batch came to: a verdict, or why it judged nothing. */
type Outcome =
  | { readonly judged: true; readonly verdict: Verdict }
  | { readonly judged: false; readonly reason: string };

/** A batch's ratio, and what it came to. */
type BatchFigures = { readonly ratio: number } & Outcome;

/** One batch of a run, as a comparison reads it. */
export type RunBatch = BatchKey & BatchFigures;

/** A timing run, as a comparison reads it. */
export interface Run {
  readonly header: RunHeader;
  readonly batches: readonly RunBatch[];
}

/** Which batch: its subject and the way Node was run. */
interface BatchKey {
  readonly subject: string;
  readonly mode: string;
}

/** One batch of two runs of one machine, side by side. */
interface ComparedBatch extends BatchKey {
  readonly first: BatchFigures;
  readonly second: BatchFigures;
}

/** Two runs of one machine set side by side, with what each holds that the other does not. */
interface Comparison {
  readonly first: RunHeader;
  readonly second: RunHeader;
  readonly paired: readonly ComparedBatch[];
  readonly onlyInFirst: readonly BatchKey[];
  readonly onlyInSecond: readonly BatchKey[];
}

/** What a timing run is told: its machine, that machine's uncertainty, and the processes of each side. */
interface TimingTerms {
  readonly machine: string;
  readonly uncertainty: number;
  readonly processes: number;
}

/** What the command line gives a timing run, as text. */
interface GivenTerms {
  readonly machine: string | undefined;
  readonly uncertainty: string | undefined;
  readonly processes: string | undefined;
}

const Uncertainty = z.coerce.number().gt(0).lt(1);

/** The processes of each side where none are given: a multiple of the number of sides. */
const DEFAULT_PROCESSES = '30';

/**
 * Read a machine's systematic uncertainty, as the run is given it.
 *
 * @param text - The value given, as a fraction: `0.05` for five per cent.
 * @returns The fraction, or why it is refused: none given, or not a number
 * above nothing and below one.
 */
export function parseUncertainty(text: string | undefined): Result<number, string> {
  if (text === undefined || text.trim() === '') {
    return err("No uncertainty was given: a run is told its machine's systematic uncertainty.");
  }
  const parsed = Uncertainty.safeParse(text);
  return parsed.success
    ? ok(parsed.data)
    : err(`The uncertainty "${text}" is not a fraction above nothing and below one.`);
}

/** Read the processes of each side: a whole number above nothing, and a multiple of the sides. */
function parseProcesses(text: string): Result<number, string> {
  const parsed = z.coerce.number().int().positive().safeParse(text);
  return parsed.success && parsed.data % ARMS.length === 0
    ? ok(parsed.data)
    : err(
        `The number of processes, "${text}", must be a whole number above nothing and a ` +
          `multiple of ${String(ARMS.length)}, so every side runs in every position equally often.`,
      );
}

/**
 * Read what a timing run is given, before anything is timed.
 *
 * @param given - The machine's name, its uncertainty and the processes of each
 * side, as the command line gives them.
 * @returns The terms of the run, or the first refusal: no machine named, no
 * uncertainty or one out of range, or processes that are no multiple of the sides.
 */
export function timingTermsOf(given: GivenTerms): Result<TimingTerms, string> {
  if (given.machine === undefined || given.machine.trim() === '') {
    return err('No machine was named: a timing run names its machine.');
  }
  const uncertainty = parseUncertainty(given.uncertainty);
  if (!uncertainty.ok) {
    return uncertainty;
  }
  const processes = parseProcesses(given.processes ?? DEFAULT_PROCESSES);
  if (!processes.ok) {
    return processes;
  }
  return ok({ machine: given.machine, uncertainty: uncertainty.value, processes: processes.value });
}

/** What a run's first line says; a proof that times nothing names no machine. */
type HeaderFacts = Omit<RunHeader, 'machine'> & { readonly machine: Machine | undefined };

/** The record a run's first line holds. */
interface HeaderRecord {
  readonly run: Omit<RunHeader, 'machine'> & { readonly machine?: Machine };
}

/** The record of one batch. */
type BatchRecord = BatchKey & { readonly processes: number } & Judgement;

/**
 * The record a run's first line holds.
 *
 * @param facts - What was run, where, with which Node, and for a timing, on which machine.
 * @returns The record, as the tool prints it.
 */
export function headerRecord(facts: HeaderFacts): HeaderRecord {
  const { machine, ...rest } = facts;
  return { run: { ...rest, ...(machine === undefined ? {} : { machine }) } };
}

/**
 * The record of one batch, as the tool prints it and as {@link readRun} reads it.
 *
 * @param subject - The element's function.
 * @param mode - The way Node was run.
 * @param processes - The processes of each side.
 * @param judgement - What the batch came to.
 * @returns The record.
 */
export function batchRecord(
  subject: string,
  mode: string,
  processes: number,
  judgement: Judgement,
): BatchRecord {
  return { subject, mode, processes, ...judgement };
}

const MACHINE_FIELDS = [
  'name',
  'estimatedSystematicUncertainty',
  'cpu',
  'cores',
  'arch',
  'platform',
  'memoryBytes',
] as const satisfies readonly (keyof Machine)[];

function sameBatch(one: BatchKey): (other: BatchKey) => boolean {
  return (other) => other.subject === one.subject && other.mode === one.mode;
}

function keyOf({ subject, mode }: BatchKey): BatchKey {
  return { subject, mode };
}

function figuresOf(batch: RunBatch): BatchFigures {
  return batch.judged
    ? { ratio: batch.ratio, judged: true, verdict: batch.verdict }
    : { ratio: batch.ratio, judged: false, reason: batch.reason };
}

/**
 * Set the batches of two runs side by side, where both were made on one machine.
 *
 * @param first - One run.
 * @param second - Another.
 * @returns Both headers, each batch the two runs share with both figures, and
 * the batches each holds alone; or a refusal that names how the machines differ.
 */
export function compareRuns(first: Run, second: Run): Result<Comparison, string> {
  const differing = MACHINE_FIELDS.filter(
    (field) => first.header.machine[field] !== second.header.machine[field],
  );
  if (differing.length > 0) {
    return err(
      `The two runs were made on different machines (they differ in ${differing.join(', ')}), ` +
        'and figures from different machines are never set side by side.',
    );
  }
  const paired = first.batches.flatMap((batch) => {
    const other = second.batches.find(sameBatch(batch));
    return other === undefined
      ? []
      : [{ ...keyOf(batch), first: figuresOf(batch), second: figuresOf(other) }];
  });
  return ok({
    first: first.header,
    second: second.header,
    paired,
    onlyInFirst: first.batches.filter((batch) => !second.batches.some(sameBatch(batch))).map(keyOf),
    onlyInSecond: second.batches
      .filter((batch) => !first.batches.some(sameBatch(batch)))
      .map(keyOf),
  });
}
