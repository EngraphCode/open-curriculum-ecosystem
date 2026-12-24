/**
 * The statusline's `needs you` line: the sessions that wait for the human engineer.
 *
 * @remarks
 * It stands in every window, on a line of its own above the rest, and names the
 * sessions that wait for a person, the longest wait first. With nobody waiting
 * there is no line. When that cannot be told the line says `?`, since silence
 * would read as nobody waiting.
 *
 * Claude Code cuts off what is too long for the window, so what must not be lost
 * comes first: the `?`, then the names that fit, then a count of the others.
 *
 * It has the yellow of the owner-attention bell, which also asks for the human
 * engineer. Red stays for faults.
 *
 * @packageDocumentation
 */

import { type ClaudeSession } from './claude-session-file.js';
import {
  readClaudeSessions,
  type ProcessTable,
  type SessionFolder,
  type SessionsReading,
} from './claude-sessions.js';
import { BOLD, RESET, YELLOW } from './statusline-ansi.js';

const LABEL = 'needs you:';
/** Stands for the sessions that could not be told. */
const CANNOT_TELL = '?';
const CUT = '…';
/** Columns of the window that Claude Code's own documentation leaves free. */
const MARGIN = 4;
/** As many characters of a session's id as the identity segment shows. */
const ID_PREFIX_LENGTH = 6;
/** Control and invisible formatting characters: a name reaches the terminal. */
const UNPRINTABLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu;
/** From here on a character may take two columns, so each is counted as two. */
const FIRST_WIDE_CODE_POINT = 0x11_00;

/** What the line is made from. */
export interface NeedsYouInputs {
  readonly folder: SessionFolder;
  readonly processes: ProcessTable;
  /** The session whose statusline is drawn. */
  readonly ownSessionId: string | undefined;
  /** The time of the redraw, in Unix milliseconds. */
  readonly now: number;
  /** The window's width as the `COLUMNS` variable gives it. */
  readonly columns: string | undefined;
}

/**
 * Gather and format the line. A fault in here is one more thing that cannot be
 * told, and never takes the rest of the statusline away.
 *
 * @returns The coloured line, or `undefined` when nobody waits.
 */
export function needsYouLine(inputs: NeedsYouInputs): string | undefined {
  try {
    const { folder, processes, ownSessionId, now, columns } = inputs;
    return formatNeedsYou(
      readClaudeSessions(folder, processes, ownSessionId, now),
      roomFor(columns) - LABEL.length - 1,
    );
  } catch {
    return paint(CANNOT_TELL);
  }
}

/** The columns that a line may take; without a width that can be used, any number. */
function roomFor(columns: string | undefined): number {
  const width = Number(columns);
  return Number.isInteger(width) && width > 0 ? width - MARGIN : Number.POSITIVE_INFINITY;
}

function formatNeedsYou(reading: SessionsReading, room: number): string | undefined {
  const names = reading.waitingForPerson.map((session) => shortName(session));
  if (names.length === 0) {
    return reading.certain ? undefined : paint(CANNOT_TELL);
  }
  const lead = reading.certain ? '' : `${CANNOT_TELL} · `;
  return paint(lead + fitNames(names, room - lead.length));
}

/**
 * As many names as fit, and the count of those left out. The first name is cut
 * short where it does not fit by itself.
 */
function fitNames(names: readonly string[], room: number): string {
  for (let shown = names.length; shown > 0; shown -= 1) {
    const text = names.slice(0, shown).join(', ') + leftOut(names.length - shown);
    if (widthOf(text) <= room) {
      return text;
    }
  }
  const [first = ''] = names;
  const others = leftOut(names.length - 1);
  return cutTo(first, room - others.length) + others;
}

function leftOut(count: number): string {
  return count === 0 ? '' : ` +${String(count)}`;
}

/** The start of a name in so many columns, its mark of a cut included. */
function cutTo(name: string, room: number): string {
  let start = '';
  for (const character of name) {
    if (widthOf(start + character) + CUT.length > room) {
      break;
    }
    start += character;
  }
  return start.trimEnd() + CUT;
}

/** The most columns that a text can take. */
function widthOf(text: string): number {
  return [...text].reduce(
    (width, character) => width + ((character.codePointAt(0) ?? 0) < FIRST_WIDE_CODE_POINT ? 1 : 2),
    0,
  );
}

function paint(text: string): string {
  return `${YELLOW}${BOLD}${LABEL}${RESET} ${YELLOW}${text}${RESET}`;
}

/** The name up to its first bracket, or else the start of the session's id. */
function shortName({ name, sessionId }: ClaudeSession): string {
  const [beforeBracket = ''] = printable(name ?? '').split('(');
  const short = beforeBracket.trim();
  return short.length > 0 ? short : printable(sessionId).slice(0, ID_PREFIX_LENGTH);
}

function printable(text: string): string {
  return text.replaceAll(UNPRINTABLE, '');
}
