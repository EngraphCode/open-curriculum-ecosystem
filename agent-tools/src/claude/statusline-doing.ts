/**
 * The statusline's `doing:` row: what this session says it is doing now.
 *
 * @remarks
 * `claims heartbeat --doing` writes the words and the time to one small file for
 * the session, named by its id prefix, in the user's state home, where the
 * statusline's other state lives. The file is written whole and then moved into
 * place. The row stands below the rest, so that it never takes the logo's room.
 *
 * The words are a claim about the present that nothing checks, so their age
 * stands beside them, and past thirty minutes the row is dimmed. A session sets
 * them at each boundary of its work, and one that has said nothing new for that
 * long may well have moved on. The row is a glance: a file that is missing,
 * broken or of another shape gives no row and no error.
 *
 * @packageDocumentation
 */

import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { writeTextAtomically } from '../collaboration-state/atomic-file.js';
import { failureAsError } from '../core/failure-as-error.js';
import { getJsonValue, isJsonObject, parseJsonTextResult } from '../core/json.js';
import { type RepositoryProbe } from '../hook-policy/repository-probe.js';
import { DIM, RESET } from './statusline-ansi.js';
import { formatCountdown } from './statusline-countdown.js';
import { printable } from './statusline-printable.js';
import { cutTo, roomFor, widthOf } from './statusline-width.js';

const LABEL = 'doing: ';

/**
 * The most characters that the words may have. The row is `doing: <words> (12m)`:
 * in a window of 80 columns, 4 of them left free, 60 characters stand whole
 * beside the label and the age.
 */
export const DOING_MAX_CHARACTERS = 60;

/** Words stamped further ahead of the clock than this give no row. */
const AHEAD_AFTER_SECONDS = 300;

/** Words older than this are old. */
const OLD_AFTER_SECONDS = 1800;

/** The form of a session's id prefix that may name a file; it cannot name another directory. */
const PREFIX_FORM = /^[A-Za-z0-9_-]{1,128}$/;

/**
 * The directory of the sessions' files, under the state home; `undefined` where
 * neither the state home nor the home folder is known. An empty value is not
 * known: it would name a folder that depends on the working directory.
 */
export function resolveDoingStateDir(
  stateHome: string | undefined,
  home: string | undefined,
): string | undefined {
  const given = (folder: string | undefined): folder is string =>
    folder !== undefined && folder.length > 0;
  if (given(stateHome)) {
    return join(stateHome, 'practice-statusline-doing');
  }
  return given(home) ? join(home, '.local', 'state', 'practice-statusline-doing') : undefined;
}

function doingPath(stateDir: string, prefix: string): string | undefined {
  return PREFIX_FORM.test(prefix) ? join(stateDir, `${prefix}.json`) : undefined;
}

/** The text on one line: each run of space and line breaks is one space, and nothing unprintable stays. */
export function oneLine(text: string): string {
  return printable(text.replaceAll(/\s+/gu, ' ')).trim();
}

/** The filesystem surface the write needs, injected for tests (ADR-078). */
export interface DoingFs {
  readonly makeDirectory: (path: string) => Promise<void>;
  /** Writes the whole text beside the file and then moves it into place. */
  readonly writeWhole: (path: string, text: string) => Promise<void>;
}

/** The write as the command makes it. */
export const diskDoingFs: DoingFs = {
  makeDirectory: async (path) => {
    await mkdir(path, { recursive: true, mode: 0o700 });
  },
  writeWhole: (path, text) => writeTextAtomically(path, text, { mode: 0o600 }),
};

/** Write the session's file. A failure is returned, never thrown. */
export async function writeDoing(
  stateDir: string,
  prefix: string,
  said: { readonly words: string; readonly written_at: string },
  fs: DoingFs,
): Promise<Result<undefined, Error>> {
  const path = doingPath(stateDir, prefix);
  if (path === undefined) {
    return err(new Error("the claim's session prefix cannot name a file"));
  }
  try {
    await fs.makeDirectory(stateDir);
    await fs.writeWhole(path, JSON.stringify(said));
    return ok(undefined);
  } catch (error) {
    return err(failureAsError(error, 'writeDoing'));
  }
}

/**
 * The row for the session file's text at a time.
 *
 * @param text - The file's whole text; undefined where it could not be read.
 * @param now - The time to judge the words' age by.
 * @param columns - The window's width as the `COLUMNS` variable gives it.
 * @returns The row, or `undefined` where there is nothing that can be shown.
 */
export function doingRow(
  text: string | undefined,
  now: Date,
  columns: string | undefined,
): string | undefined {
  const said = text === undefined ? undefined : saidIn(text);
  if (said === undefined) {
    return undefined;
  }
  const seconds = (now.getTime() - said.writtenAt) / 1000;
  return seconds < -AHEAD_AFTER_SECONDS ? undefined : paint(said.words, seconds, columns);
}

/** Words to show and the time they were written, read with no trust in the file's shape. */
function saidIn(text: string): { readonly words: string; readonly writtenAt: number } | undefined {
  const parsed = parseJsonTextResult(text, 'doing');
  if (!parsed.ok || !isJsonObject(parsed.value)) {
    return undefined;
  }
  const words = getJsonValue(parsed.value, 'words');
  const written = getJsonValue(parsed.value, 'written_at');
  if (typeof words !== 'string' || typeof written !== 'string') {
    return undefined;
  }
  const said = { words: oneLine(words), writtenAt: Date.parse(written) };
  const length = [...said.words].length;
  return length > 0 && length <= DOING_MAX_CHARACTERS && Number.isFinite(said.writtenAt)
    ? said
    : undefined;
}

function paint(words: string, seconds: number, columns: string | undefined): string {
  const age = ` (${formatCountdown(seconds)})`;
  const room = roomFor(columns) - LABEL.length - age.length;
  const row = `${LABEL}${widthOf(words) <= room ? words : cutTo(words, room)}${age}`;
  return seconds > OLD_AFTER_SECONDS ? `${DIM}${row}${RESET}` : row;
}

/**
 * Read the session's file and give the row.
 *
 * @param prefix - The session's `session_id_prefix`.
 * @param readText - Reads the disk; injected in tests.
 */
export function gatherDoing(
  prefix: string | undefined,
  now: Date,
  columns: string | undefined,
  stateDir: string | undefined,
  readText: RepositoryProbe['readText'],
): string | undefined {
  const path =
    prefix === undefined || stateDir === undefined ? undefined : doingPath(stateDir, prefix);
  if (path === undefined) {
    return undefined;
  }
  const reading = readText(path);
  return doingRow(reading.kind === 'text' ? reading.text : undefined, now, columns);
}
