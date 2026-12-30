/**
 * The pieces of drift that wait for an answer. While one does, the gate starts no agent.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import { OPEN_DRIFT_FILE } from './index-of-files.js';
import { driftIn } from './report-pieces.js';

const pieceSchema = z.strictObject({
  /** The number that it is answered by. No number is given twice. */
  piece: z.number().int().positive(),
  what: z.string(),
  serves: z.string(),
  seenIn: z.string(),
  /** The path of the report that named it, from the checkout's root. */
  report: z.string(),
});

const openDriftSchema = z.strictObject({
  /** The number of the next piece. */
  next: z.number().int().positive(),
  open: z.array(pieceSchema),
});

/** A piece of drift with no answer yet. */
export type OpenPiece = Readonly<z.infer<typeof pieceSchema>>;

/** The pieces that wait, and the number of the next one. */
interface OpenDrift {
  readonly next: number;
  readonly open: readonly OpenPiece[];
}

/** Read the file; where there is none, no piece waits. */
function parse(text: string | undefined): Result<OpenDrift, string> {
  if (text === undefined) {
    return ok({ next: 1, open: [] });
  }
  const parsed = openDriftSchema.safeParse(parseJsonLine(text));
  return parsed.success
    ? ok(parsed.data)
    : err(`${OPEN_DRIFT_FILE} cannot be read, so nobody can tell which drift waits for an answer`);
}

function write(drift: OpenDrift): string {
  return `${JSON.stringify(drift, undefined, 2)}\n`;
}

/** The pieces that wait for an answer, or in plain words why they cannot be told. */
export function openPieces(text: string | undefined): Result<readonly OpenPiece[], string> {
  const drift = parse(text);
  return drift.ok ? ok(drift.value.open) : drift;
}

/**
 * The open drift once a report is in: each piece of drift that it names waits for an answer.
 *
 * @remarks
 * A piece that waits already, in the same words, keeps its number. One that was answered no longer stands
 * in the file, so one that moves again is new, and waits again. A file that cannot be read is left as it
 * is: the gate refuses every start until it is mended.
 *
 * @param before - The text of the file, or `undefined` where there is none.
 * @param goalInHand - The number of the goal in hand, where there is one.
 * @returns The new text of the file.
 */
export function withReport(
  before: string | undefined,
  report: { readonly text: string; readonly keptIn: string },
  goalInHand: number | undefined,
): string {
  const drift = parse(before);
  if (!drift.ok) {
    return before ?? '';
  }
  const found = driftIn(report.text, goalInHand);
  const known = new Set(drift.value.open.map(({ what }) => what));
  const named = new Map(found.map((piece) => [piece.what, piece]));
  const again = drift.value.open.map((piece) => {
    const now = named.get(piece.what);
    return now === undefined ? piece : { ...piece, ...now, report: report.keptIn };
  });
  const added = found
    .filter(({ what }) => !known.has(what))
    .map((piece, index) => ({
      piece: drift.value.next + index,
      ...piece,
      report: report.keptIn,
    }));
  return write({ next: drift.value.next + added.length, open: [...again, ...added] });
}

/** A piece that was answered, and the file without it. */
interface Answered {
  readonly piece: OpenPiece;
  readonly text: string;
}

/** Take a piece that was answered out of the file, or say why it cannot be. */
export function withoutPiece(before: string | undefined, number: number): Result<Answered, string> {
  const drift = parse(before);
  if (!drift.ok) {
    return drift;
  }
  const { next, open } = drift.value;
  const piece = open.find((one) => one.piece === number);
  if (piece === undefined) {
    const waiting = open.map((one) => String(one.piece)).join(', ');
    const others = waiting === '' ? 'none does' : `these do: ${waiting}`;
    return err(`no piece ${String(number)} waits for an answer; ${others}`);
  }
  return ok({ piece, text: write({ next, open: open.filter((one) => one !== piece) }) });
}
