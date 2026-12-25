/**
 * One of Claude Code's own session files, parsed at the boundary.
 *
 * @remarks
 * Claude Code keeps a `<pid>.json` for each running session in the `sessions`
 * folder of its configuration directory. Its documentation says that the files
 * exist and when they are removed, and does not describe what is in them, so a
 * version may change them. So a file is a fault, and never a guess, when the
 * fields that say who wrote it and what it is doing are missing or in a form not
 * known here. Two cases are no fault of the file: a session that has just started
 * has no status yet, and a bad `promptedAt` spoils that field alone, which says
 * nothing of what the session is doing. The documented way to the same facts is
 * `claude agents --json`, which is the way back if the files change.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { isPlainObject, nonBlankString } from '../core/json-narrowing.js';

/** Why a waiting session waits, of the reasons known here. */
export type WaitReason =
  'input needed' | 'permission prompt' | 'sandbox request' | 'worker request' | 'dialog open';

/** A session that waits, why, and since when in Unix milliseconds. */
export interface Waiting {
  readonly status: 'waiting';
  readonly waitingFor: WaitReason;
  readonly since: number;
}

/**
 * What a session is doing. A session that is `starting` has written its file and
 * not yet a status. One in `shell` has ended its turn while a shell command that it
 * started in the background still runs, and waits for nobody.
 */
export type SessionActivity =
  | { readonly status: 'starting' }
  | { readonly status: 'busy' | 'idle' | 'shell'; readonly since: number }
  | Waiting;

/** The facts of one session file that this repository uses. */
export interface ClaudeSession {
  readonly pid: number;
  /** When the process started, in UTC, as `ps` prints it (`Thu Dec 24 09:05:07 2026`). */
  readonly procStart: string;
  readonly sessionId: string;
  readonly name: string | undefined;
  readonly activity: SessionActivity;
  /**
   * When a person last wrote to the session, in Unix milliseconds; absent until
   * one has, and `cannot tell` when the file holds something that is no time.
   */
  readonly promptedAt: number | 'cannot tell' | undefined;
}

/** A file that could not be told, with what is still known of the process that wrote it. */
export interface SessionFileFault {
  readonly pid: number;
  /** Absent when the file does not parse or lacks it. */
  readonly procStart: string | undefined;
}

/** Shape of the fields read, before any is narrowed. */
interface SessionFields {
  readonly pid?: unknown;
  readonly procStart?: unknown;
  readonly sessionId?: unknown;
  readonly name?: unknown;
  readonly status?: unknown;
  readonly statusUpdatedAt?: unknown;
  readonly waitingFor?: unknown;
  readonly promptedAt?: unknown;
  readonly startedAt?: unknown;
}

/** How long a session may take to its first status. The one that was watched took 19 ms. */
const STARTING_MS = 60_000;

const SESSION_FILE_NAME = /^([1-9]\d*)\.json$/;

/**
 * The process id that a file name stands for, or `undefined` for the other files
 * that Claude Code keeps in the same folder.
 */
export function sessionFilePid(fileName: string): number | undefined {
  const digits = SESSION_FILE_NAME.exec(fileName)?.[1];
  return digits === undefined ? undefined : Number(digits);
}

/**
 * Parse the text of one session file.
 *
 * @param pid - The process id in the file's name, which the file must repeat.
 * @param text - The file's content.
 * @param now - The time of the reading, in Unix milliseconds.
 * @returns The session, or a fault when any field used here is not as expected.
 */
export function parseSessionFile(
  pid: number,
  text: string,
  now: number,
): Result<ClaudeSession, SessionFileFault> {
  const fields = parseFields(text);
  const session = fields === undefined ? undefined : toSession(pid, fields, now);
  return session === undefined
    ? err({ pid, procStart: nonBlankString(fields?.procStart) })
    : ok(session);
}

function toSession(pid: number, fields: SessionFields, now: number): ClaudeSession | undefined {
  const procStart = nonBlankString(fields.procStart);
  const sessionId = nonBlankString(fields.sessionId);
  const activity = parseActivity(fields, now);
  if (
    fields.pid !== pid ||
    procStart === undefined ||
    sessionId === undefined ||
    activity === undefined
  ) {
    return undefined;
  }
  const promptedAt = parsePromptedAt(fields.promptedAt);
  return { pid, procStart, sessionId, name: nonBlankString(fields.name), activity, promptedAt };
}

function parseFields(text: string): SessionFields | undefined {
  try {
    const parsed: unknown = JSON.parse(text);
    return isSessionFields(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

function parsePromptedAt(value: unknown): ClaudeSession['promptedAt'] {
  return value === undefined || isInstant(value) ? value : 'cannot tell';
}

function parseActivity(fields: SessionFields, now: number): SessionActivity | undefined {
  if (fields.status === undefined && fields.statusUpdatedAt === undefined) {
    return hasJustStarted(fields.startedAt, now) ? { status: 'starting' } : undefined;
  }
  return parseStatus(fields);
}

function parseStatus(fields: SessionFields): SessionActivity | undefined {
  const { status, waitingFor, statusUpdatedAt: since } = fields;
  if (!isInstant(since)) {
    return undefined;
  }
  if (status === 'busy' || status === 'idle' || status === 'shell') {
    return { status, since };
  }
  return status === 'waiting' && isWaitReason(waitingFor)
    ? { status, waitingFor, since }
    : undefined;
}

function hasJustStarted(startedAt: unknown, now: number): boolean {
  return isInstant(startedAt) && Math.abs(now - startedAt) < STARTING_MS;
}

function isWaitReason(value: unknown): value is WaitReason {
  switch (value) {
    case 'input needed':
    case 'permission prompt':
    case 'sandbox request':
    case 'worker request':
    case 'dialog open':
      return true;
    default:
      return false;
  }
}

function isSessionFields(value: unknown): value is SessionFields {
  return isPlainObject(value);
}

function isInstant(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}
