/**
 * The machine a timing run is made on, and what may be done with two runs.
 *
 * Every run names its machine and carries that machine's systematic
 * uncertainty, an estimate the run is given and never defaults. Figures from
 * different machines are never set side by side, so two runs are compared only
 * where every fact of their machines is the same.
 */
import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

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

/** One batch of a run, as far as a comparison reads it. */
interface RunBatch {
  readonly subject: string;
  readonly mode: string;
  readonly ratio: number;
  readonly verdict: string;
}

/** A timing run, as far as a comparison reads it. */
export interface Run {
  readonly machine: Machine;
  readonly batches: readonly RunBatch[];
}

/** One batch of two runs of one machine, side by side. */
export interface ComparedBatch {
  readonly subject: string;
  readonly mode: string;
  readonly first: Pick<RunBatch, 'ratio' | 'verdict'>;
  readonly second: Pick<RunBatch, 'ratio' | 'verdict'>;
}

const Uncertainty = z.coerce.number().gt(0).lt(1);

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

const MACHINE_FIELDS = [
  'name',
  'estimatedSystematicUncertainty',
  'cpu',
  'cores',
  'arch',
  'platform',
  'memoryBytes',
] as const satisfies readonly (keyof Machine)[];

/**
 * Set the batches of two runs side by side, where both were made on one machine.
 *
 * @param first - One run.
 * @param second - Another.
 * @returns Each batch the two runs share, with both figures, or a refusal that
 * names how the machines differ.
 */
export function compareRuns(first: Run, second: Run): Result<readonly ComparedBatch[], string> {
  const differing = MACHINE_FIELDS.filter(
    (field) => first.machine[field] !== second.machine[field],
  );
  if (differing.length > 0) {
    return err(
      `The two runs were made on different machines (they differ in ${differing.join(', ')}), ` +
        'and figures from different machines are never set side by side.',
    );
  }
  return ok(
    first.batches.flatMap(({ subject, mode, ratio, verdict }) => {
      const other = second.batches.find(
        (batch) => batch.subject === subject && batch.mode === mode,
      );
      return other === undefined
        ? []
        : [
            {
              subject,
              mode,
              first: { ratio, verdict },
              second: { ratio: other.ratio, verdict: other.verdict },
            },
          ];
    }),
  );
}

const MachineRecord = z.object({
  name: z.string(),
  estimatedSystematicUncertainty: z.number(),
  cpu: z.string(),
  cores: z.number(),
  arch: z.string(),
  platform: z.string(),
  memoryBytes: z.number(),
});

const HeaderLine = z.object({ run: z.object({ machine: MachineRecord }) });

const BatchLine = z.object({
  subject: z.string(),
  mode: z.string(),
  ratio: z.number(),
  /** A batch whose control was not seen has no verdict: it judged nothing. */
  verdict: z.string().default('nothing-judged'),
});

function parseLine(line: string): Result<unknown, string> {
  try {
    return ok(JSON.parse(line));
  } catch {
    return err(`A line of the run is not JSON: ${line}`);
  }
}

/**
 * Read a timing run from the text the tool printed for it.
 *
 * @param text - Every line the run printed.
 * @returns The machine and the batches, or why the text is no timing run.
 */
export function readRun(text: string): Result<Run, string> {
  let machine: Machine | undefined;
  const batches: RunBatch[] = [];
  for (const line of text.split('\n').filter((one) => one.trim() !== '')) {
    const parsed = parseLine(line);
    if (!parsed.ok) {
      return parsed;
    }
    const header = HeaderLine.safeParse(parsed.value);
    const batch = BatchLine.safeParse(parsed.value);
    if (header.success) {
      machine = header.data.run.machine;
    } else if (batch.success) {
      batches.push(batch.data);
    }
  }
  return machine === undefined
    ? err('The text names no machine, so it is no timing run of this tool.')
    : ok({ machine, batches });
}
