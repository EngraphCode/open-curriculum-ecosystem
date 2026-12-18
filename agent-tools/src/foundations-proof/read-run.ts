/**
 * Reading a timing run back from what the tool printed to its standard output:
 * one header, then the lines of its batches, each line of a kind the tool writes.
 */
import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import type { Verdict } from './judgement.js';
import type { Run, RunBatch, RunHeader } from './runs.js';

const MachineRecord = z.object({
  name: z.string(),
  estimatedSystematicUncertainty: z.number(),
  cpu: z.string(),
  cores: z.number(),
  arch: z.string(),
  platform: z.string(),
  memoryBytes: z.number(),
});

const HeaderLine = z.object({
  run: z.object({
    command: z.array(z.string()),
    commit: z.string(),
    uncommittedChanges: z.boolean(),
    node: z.string(),
    machine: MachineRecord,
  }),
});

const VERDICTS = [
  'faster-beyond-the-limit',
  'slower-beyond-the-limit',
  'no-difference-this-machine-can-show',
] as const satisfies readonly Verdict[];

const BATCH_KEY = { subject: z.string(), mode: z.string(), ratio: z.number() };

const BatchLine = z.discriminatedUnion('judged', [
  z.object({ ...BATCH_KEY, judged: z.literal(true), verdict: z.enum(VERDICTS) }),
  z.object({ ...BATCH_KEY, judged: z.literal(false), reason: z.string() }),
]);

/** What a line of a run is, by the field that only that kind of line has. */
const KIND_FIELDS = [
  ['run', 'header'],
  ['subject', 'batch'],
  ['root', 'folder'],
  ['times', 'times'],
] as const;

type LineKind = (typeof KIND_FIELDS)[number][1];

/** What is wrong with a value, by the first thing zod finds. */
function whatIsWrong(error: z.ZodError): string {
  const [issue] = error.issues;
  const where = issue?.path.join('.') ?? '';
  return issue?.code === 'invalid_type'
    ? `${where} is not a ${issue.expected}`
    : `${where} is not one of the values this tool writes`;
}

function parseLine(line: string): Result<unknown, string> {
  try {
    return ok(JSON.parse(line));
  } catch {
    return err(
      `A line of the run is not JSON: ${line}. A saved run is what the tool wrote to its ` +
        'standard output, and nothing else.',
    );
  }
}

function kindOf(value: unknown, line: string): Result<LineKind, string> {
  const kind =
    typeof value === 'object' && value !== null
      ? KIND_FIELDS.find(([field]) => field in value)
      : undefined;
  return kind === undefined
    ? err(`A line of the run is of no kind this tool writes: ${line}`)
    : ok(kind[1]);
}

/** A run read so far: its header, once read, and its batches. */
interface Reading {
  readonly header: RunHeader | undefined;
  readonly batches: readonly RunBatch[];
}

function readHeader(reading: Reading, value: unknown): Result<Reading, string> {
  if (reading.header !== undefined) {
    return err('This text holds more than one run; save each run to its own file.');
  }
  const parsed = HeaderLine.safeParse(value);
  return parsed.success
    ? ok({ ...reading, header: parsed.data.run })
    : err(`The header of the run is not as this tool writes one: ${whatIsWrong(parsed.error)}.`);
}

function readBatch(reading: Reading, value: unknown): Result<Reading, string> {
  if (reading.header === undefined) {
    return err('A batch comes before the header of its run; a run opens with its header.');
  }
  const parsed = BatchLine.safeParse(value);
  return parsed.success
    ? ok({ ...reading, batches: [...reading.batches, parsed.data] })
    : err(`A batch of the run is not as this tool writes one: ${whatIsWrong(parsed.error)}.`);
}

function readLine(reading: Reading, line: string): Result<Reading, string> {
  const value = parseLine(line);
  if (!value.ok) {
    return value;
  }
  const kind = kindOf(value.value, line);
  if (!kind.ok) {
    return kind;
  }
  if (kind.value === 'header') {
    return readHeader(reading, value.value);
  }
  return kind.value === 'batch' ? readBatch(reading, value.value) : ok(reading);
}

/**
 * Read a timing run from the text the tool printed for it: one header, then
 * the lines of its batches.
 *
 * @param text - Every line the run printed to its standard output.
 * @returns The header and the batches, or what in the text is not one run as
 * this tool writes it.
 */
export function readRun(text: string): Result<Run, string> {
  let reading: Result<Reading, string> = ok({ header: undefined, batches: [] });
  for (const line of text.split('\n').filter((one) => one.trim() !== '')) {
    if (!reading.ok) {
      return reading;
    }
    reading = readLine(reading.value, line);
  }
  if (!reading.ok) {
    return reading;
  }
  const { header, batches } = reading.value;
  return header === undefined
    ? err('The text holds no header, so it is no timing run of this tool.')
    : ok({ header, batches });
}
