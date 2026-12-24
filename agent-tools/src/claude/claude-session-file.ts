/**
 * One of Claude Code's own session files, parsed at the boundary.
 *
 * @remarks
 * Claude Code keeps a `<pid>.json` for each running session in the `sessions`
 * folder of its configuration directory. Its documentation says that the files
 * exist and when they are removed, and does not describe what is in them, so a
 * version may change them. This module therefore takes nothing on trust: a file
 * that lacks a field used here, or holds a status or a reason not known here, is
 * a fault, and never a guess. The documented way to the same facts is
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
 * not yet a status, which was seen to follow within a second.
 */
export type SessionActivity =
  | { readonly status: 'starting' }
  | { readonly status: 'busy' | 'idle'; readonly since: number }
  | Waiting;

/** The facts of one session file that this repository uses. */
export interface ClaudeSession {
  readonly pid: number;
  /** When the process started, as `ps` prints it (`Thu Dec 24 09:05:07 2026`). */
  readonly procStart: string;
  readonly sessionId: string;
  readonly name: string | undefined;
  readonly activity: SessionActivity;
  /** When a person last wrote to the session, in Unix milliseconds; absent until one has. */
  readonly promptedAt: number | undefined;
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
}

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
 * @returns The session, or a fault when any field used here is not as expected.
 */
export function parseSessionFile(
  pid: number,
  text: string,
): Result<ClaudeSession, SessionFileFault> {
  const fields = parseFields(text);
  const session = fields === undefined ? undefined : toSession(pid, fields);
  return session === undefined
    ? err({ pid, procStart: nonBlankString(fields?.procStart) })
    : ok(session);
}

function toSession(pid: number, fields: SessionFields): ClaudeSession | undefined {
  const procStart = nonBlankString(fields.procStart);
  const sessionId = nonBlankString(fields.sessionId);
  const activity = parseActivity(fields);
  const { promptedAt } = fields;
  if (procStart === undefined || sessionId === undefined || activity === undefined) {
    return undefined;
  }
  if (fields.pid !== pid || !isAbsentOrInstant(promptedAt)) {
    return undefined;
  }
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

function parseActivity(fields: SessionFields): SessionActivity | undefined {
  const { status, waitingFor, statusUpdatedAt: since } = fields;
  if (status === undefined && since === undefined) {
    return { status: 'starting' };
  }
  if (!isInstant(since)) {
    return undefined;
  }
  if (status === 'busy' || status === 'idle') {
    return { status, since };
  }
  return status === 'waiting' && isWaitReason(waitingFor)
    ? { status, waitingFor, since }
    : undefined;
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

function isAbsentOrInstant(value: unknown): value is number | undefined {
  return value === undefined || isInstant(value);
}
