/**
 * The statusline's `needs you` line: the sessions that wait for the human engineer.
 *
 * @remarks
 * It stands in every window, on a line of its own above the rest, and names
 * every session on the computer that waits for an answer or a permission, the
 * longest wait first. With nobody waiting there is no line. When that cannot be
 * told the line ends in `?`, since silence would read as nobody waiting.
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

/** Stands for the sessions that could not be told. */
const CANNOT_TELL = '?';
/** As many characters of a session's id as the identity segment shows. */
const ID_PREFIX_LENGTH = 6;
/** Control and invisible formatting characters: a name reaches the terminal. */
const UNPRINTABLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu;

/**
 * Gather and format the line. A fault in here is one more thing that cannot be
 * told, and never takes the rest of the statusline away.
 *
 * @param ownSessionId - The session whose statusline is drawn.
 * @returns The coloured line, or `undefined` when nobody waits.
 */
export function needsYouLine(
  folder: SessionFolder,
  processes: ProcessTable,
  ownSessionId: string | undefined,
): string | undefined {
  try {
    return formatNeedsYou(readClaudeSessions(folder, processes, ownSessionId));
  } catch {
    return paint([CANNOT_TELL]);
  }
}

function formatNeedsYou(reading: SessionsReading): string | undefined {
  const names = reading.waitingForPerson.map((session) => shortName(session));
  const entries = reading.certain ? names : [...names, CANNOT_TELL];
  return entries.length === 0 ? undefined : paint(entries);
}

function paint(entries: readonly string[]): string {
  return `${YELLOW}${BOLD}needs you:${RESET} ${YELLOW}${entries.join(', ')}${RESET}`;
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
