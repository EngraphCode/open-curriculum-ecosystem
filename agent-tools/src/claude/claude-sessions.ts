/**
 * What the Claude Code sessions on this computer are doing, from their own files.
 *
 * @remarks
 * The one reader of those files, apart from anything that draws or decides on
 * them. It answers two questions: which sessions wait for a person, and whether
 * that answer can be relied on. It holds no I/O; `claude-sessions-io.ts` gives it
 * the real folder and the real processes.
 *
 * A window that dies while it waits can leave its file behind, and another
 * program can be given its process number. So a file counts only if the process
 * with that number started when the file says. That is looked up only for a file
 * that would change the answer, so a reading with nobody waiting starts no
 * program. A file's age says nothing: a session can be busy for hours.
 *
 * @packageDocumentation
 */

import { err, type Result } from '@oaknational/result';

import {
  parseSessionFile,
  sessionFilePid,
  type ClaudeSession,
  type SessionFileFault,
  type Waiting,
} from './claude-session-file.js';

/** The folder of session files. */
export interface SessionFolder {
  /** The names of the files in the folder. */
  readonly list: () => Result<readonly string[], Error>;
  /** A file's text; `undefined` when the file is gone, as it is once its session exits. */
  readonly read: (fileName: string) => Result<string | undefined, Error>;
}

/** The processes of this computer. */
export interface ProcessTable {
  /** Whether any process has this number now. Starts no program. */
  readonly isRunning: (pid: number) => boolean;
  /**
   * When each process started, in UTC, as `ps` prints it in English: the form in
   * which Claude Code writes it, whatever the time zone of the session. A process
   * that has ended is not in the map. Starts a program.
   */
  readonly startsOf: (pids: readonly number[]) => Result<ReadonlyMap<number, string>, Error>;
}

/** A session that waits for a person. */
export type WaitingSession = ClaudeSession & { readonly activity: Waiting };

/** What could be told of the sessions on this computer. */
export interface SessionsReading {
  /**
   * Every file that could be told. Only the waiting ones are checked against
   * their process, so a session that crashed while busy or idle can still be here.
   */
  readonly sessions: readonly ClaudeSession[];
  /** The running sessions that wait for a person, the longest wait first. */
  readonly waitingForPerson: readonly WaitingSession[];
  /** False when the folder, or the file of a running session, could not be told. */
  readonly legible: boolean;
  /**
   * False when a session that waits for a person may be missing from the list: it is not `legible`,
   * or the session that asks is not among those read.
   */
  readonly certain: boolean;
}

/** How a file stands to the process that has its number. */
type Standing = 'same process' | 'ended' | 'cannot tell';

/** The form in which a start time can be compared, once its spaces are single. */
const START_TIME = /^[A-Z][a-z]{2} [A-Z][a-z]{2} \d{1,2} \d{2}:\d{2}:\d{2} \d{4}$/;

/**
 * Read what every session on this computer is doing.
 *
 * @param folder - The folder of session files.
 * @param processes - The processes of this computer.
 * @param ownSessionId - The session that asks. For the reading to be `certain`, its
 *   own file must be among those read: if it is not, this is not the folder that the
 *   sessions write to. A caller with no session of its own can go by `legible`.
 * @param now - The time of the reading, in Unix milliseconds.
 * @returns The sessions, those that wait for a person, and whether that is certain.
 */
export function readClaudeSessions(
  folder: SessionFolder,
  processes: ProcessTable,
  ownSessionId: string | undefined,
  now: number,
): SessionsReading {
  const listing = folder.list();
  if (!listing.ok) {
    return { sessions: [], waitingForPerson: [], legible: false, certain: false };
  }
  const files = listing.value
    .map((fileName) => readSessionFile(folder, fileName, now))
    .filter((file) => file !== undefined);
  const sessions = files.flatMap((file) => (file.ok ? [file.value] : []));
  const faults = files.flatMap((file) => (file.ok ? [] : [file.error]));
  const candidates = sessions.filter((session) => waitsForPerson(session));
  const standingOf = lookUpStandings([...candidates, ...faults], processes);
  const legible =
    candidates.every((session) => standingOf(session) !== 'cannot tell') &&
    faults.every((fault) => standingOf(fault) === 'ended');
  return {
    sessions,
    waitingForPerson: candidates
      .filter((session) => standingOf(session) === 'same process')
      .toSorted((a, b) => a.activity.since - b.activity.since),
    legible,
    certain: legible && sessions.some((session) => session.sessionId === ownSessionId),
  };
}

/** `dialog open` is left out: it may be a menu that the person opened. */
function waitsForPerson(session: ClaudeSession): session is WaitingSession {
  const { activity } = session;
  return activity.status === 'waiting' && activity.waitingFor !== 'dialog open';
}

/**
 * Read one file, and once more if it cannot be told: Claude Code writes a file in
 * its place, so it may have been half written. `undefined` when it is no
 * session's file, or its session has exited.
 */
function readSessionFile(
  folder: SessionFolder,
  fileName: string,
  now: number,
): Result<ClaudeSession, SessionFileFault> | undefined {
  const pid = sessionFilePid(fileName);
  if (pid === undefined) {
    return undefined;
  }
  const attempt = (): Result<ClaudeSession, SessionFileFault> | undefined => {
    const text = folder.read(fileName);
    if (!text.ok) {
      return err({ pid, procStart: undefined });
    }
    return text.value === undefined ? undefined : parseSessionFile(pid, text.value, now);
  };
  const first = attempt();
  return first?.ok === false ? attempt() : first;
}

/** Look up, in one go, how each file stands to the process that has its number. */
function lookUpStandings(
  files: readonly SessionFileFault[],
  processes: ProcessTable,
): (file: SessionFileFault) => Standing {
  const running = new Set(files.map(({ pid }) => pid).filter((pid) => processes.isRunning(pid)));
  const comparable = files.filter((file) => running.has(file.pid) && hasStartTime(file));
  const starts =
    comparable.length === 0 ? undefined : processes.startsOf(comparable.map(({ pid }) => pid));
  return (file) => {
    if (!running.has(file.pid)) {
      return 'ended';
    }
    if (starts?.ok !== true || !hasStartTime(file)) {
      return 'cannot tell';
    }
    const start = starts.value.get(file.pid);
    return start !== undefined && singleSpaced(start) === singleSpaced(file.procStart)
      ? 'same process'
      : 'ended';
  };
}

function hasStartTime(
  file: SessionFileFault,
): file is SessionFileFault & { readonly procStart: string } {
  return file.procStart !== undefined && START_TIME.test(singleSpaced(file.procStart));
}

function singleSpaced(text: string): string {
  return text.trim().replaceAll(/\s+/g, ' ');
}
