/**
 * The PreCompact observer's orchestration: measure, build the observation,
 * append it, and log a failure.
 *
 * @remarks
 * The entry reads stdin and binds the measurements to `node:fs`; this module
 * does the rest, and takes the file system as an `OwnerOnlyAppendFs`, so a
 * test proves the same composition production runs.
 *
 * The observation is appended, through `appendOwnerOnly`, to
 * `.claude/logs/pre-compact-observe/observations.jsonl` under
 * `CLAUDE_PROJECT_DIR`. Nothing here is for stdout, which Claude Code takes
 * as instructions for the compaction summary. A failure is logged as a
 * three-line block, naming the step and code, in
 * `.claude/logs/hook-errors.log`. A failure that log cannot take is returned
 * as text for the entry to write to stderr, exiting 1 so that the hook-error
 * wrapper logs it:
 *
 * - `CLAUDE_PROJECT_DIR` unset or not absolute: there is nowhere to write;
 * - a platform without a uid, where every owner-only append would refuse: the
 *   refusal is named once, with nothing measured and nothing written;
 * - the append to the hook-error log failed too: both failures are named.
 *
 * The hook-errors block goes through `appendOwnerOnly` as well, so it
 * retightens that log, which the hook-error wrapper also writes, to 0o600,
 * keeping the wrapper's entries. That is harmless: the wrapper appends to it
 * as the same user, which 0o600 allows.
 *
 * Every failure it anticipates is a Result, and a measurement that cannot be
 * taken is `undefined`, so it does not throw. A throw is a defect: the
 * entry's catch narrows it through `failureAsError` and hands it to
 * {@link reportThrown}. A thrown value that is not an Error crashes the entry
 * instead (exit 1, non-blocking, logged by the hook-error wrapper).
 *
 * @packageDocumentation
 */

import { dirname, isAbsolute, posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { appendOwnerOnly, invokingUid } from '../../core/owner-only-append.js';
import type { OwnerOnlyAppendFs } from '../../core/owner-only-append-fs.js';
import { thrownReason } from './capped-read.js';
import { buildPreCompactObservation, type PreCompactRawMeasurements } from './observation.js';
import { readPreCompactPayload, type StdinRead } from './payload.js';
import type { SiblingEntry } from './siblings.js';

/** The observation log, under the project directory. */
const OBSERVATION_LOG = '.claude/logs/pre-compact-observe/observations.jsonl';

/** The hook-error log the wrapper also writes, under the project directory (ADR-167). */
const HOOK_ERROR_LOG = '.claude/logs/hook-errors.log';

/** The raw measurements the entry takes itself: all but the transcript's. */
type EntryMeasurements = Omit<PreCompactRawMeasurements, 'transcriptBytes' | 'siblingListing'>;

/**
 * What the entry hands the observer for one compaction: every raw
 * measurement except the transcript's, which the observer takes itself
 * through the two functions, because only it knows whether the payload
 * names an absolute transcript path.
 *
 * @remarks
 * `time` is the one time the observation and any hook-errors block carry.
 * Each measurement function must never throw: it returns `undefined` when it
 * cannot measure, and the observation records that measurement as absent.
 */
export interface PreCompactObserveInput extends EntryMeasurements {
  /**
   * The size in bytes of the file at an absolute path. Never throws:
   * `undefined` when the file cannot be measured.
   */
  readonly measureTranscriptBytes: (path: string) => number | undefined;
  /**
   * Every entry in a directory. Never throws: `undefined` when the directory
   * cannot be listed.
   */
  readonly listDirectory: (directory: string) => readonly SiblingEntry[] | undefined;
}

/**
 * Observe one compaction: record it, or log why it could not be recorded.
 *
 * @remarks
 * Only an absolute `transcript_path` is measured; an empty or relative one
 * gives no size and no listing. Its directory is taken with the platform's
 * `dirname`, because the harness names a host path. Log paths are joined as
 * POSIX paths, which every platform's file calls accept. See the module
 * remarks for every outcome.
 *
 * @param input - The stdin read, the process's raw measurements, and the two
 *   transcript measurements.
 * @param fs - The file-system surface; pass `nodeOwnerOnlyAppendFs`
 *   (`core/owner-only-append-fs.ts`) outside tests.
 * @returns `undefined` when the observation, or the failure to record it, was
 *   logged; else the failure, for stderr.
 */
export function observePreCompact(
  input: PreCompactObserveInput,
  fs: OwnerOnlyAppendFs,
): string | undefined {
  const { measureTranscriptBytes, listDirectory, ...measured } = input;
  const project = readProjectDirectory(measured.environment);
  if (!project.ok) {
    return project.error;
  }
  const owner = invokingUid(fs);
  if (!owner.ok) {
    return describeFailure('observation log', owner.error);
  }
  const observation = buildPreCompactObservation({
    ...measured,
    ...measureTranscript(measured.stdin, measureTranscriptBytes, listDirectory),
  });
  const appended = appendOwnerOnly(
    posix.join(project.value, OBSERVATION_LOG),
    `${JSON.stringify(observation)}\n`,
    fs,
  );
  if (appended.ok) {
    return undefined;
  }
  const unlogged = logFailure(project.value, measured.time, appended.error, fs);
  return unlogged === undefined
    ? undefined
    : `${describeFailure('observation log', appended.error)}; ${unlogged}`;
}

/**
 * Log an error the entry caught, by its code or name and never its message,
 * which can name a path.
 *
 * @param thrown - The error, narrowed through `failureAsError`.
 * @param run - The run's time and environment.
 * @param fs - The file-system surface, as for {@link observePreCompact}.
 * @returns `undefined` when the error was logged; else the failure, for stderr.
 */
export function reportThrown(
  thrown: Error,
  run: Pick<PreCompactObserveInput, 'time' | 'environment'>,
  fs: OwnerOnlyAppendFs,
): string | undefined {
  const code = thrownReason(thrown);
  const project = readProjectDirectory(run.environment);
  const unlogged = project.ok
    ? logFailure(project.value, run.time, { step: 'thrown', code }, fs)
    : project.error;
  return unlogged === undefined ? undefined : `observer threw: ${code}; ${unlogged}`;
}

/** The project directory the logs go under, or why there is none. */
function readProjectDirectory(
  environment: PreCompactObserveInput['environment'],
): Result<string, string> {
  const projectDirectory = environment.CLAUDE_PROJECT_DIR;
  if (projectDirectory === undefined) {
    return err('CLAUDE_PROJECT_DIR is unset');
  }
  return isAbsolute(projectDirectory)
    ? ok(projectDirectory)
    : err('CLAUDE_PROJECT_DIR is not an absolute path');
}

/**
 * The transcript's size and the listing of its directory, when the payload
 * gives an absolute transcript path; neither otherwise.
 */
function measureTranscript(
  stdin: StdinRead,
  measureTranscriptBytes: PreCompactObserveInput['measureTranscriptBytes'],
  listDirectory: PreCompactObserveInput['listDirectory'],
): Pick<PreCompactRawMeasurements, 'transcriptBytes' | 'siblingListing'> {
  const transcriptPath = readPreCompactPayload(stdin).fields.transcript_path;
  if (transcriptPath === undefined || !isAbsolute(transcriptPath)) {
    return { transcriptBytes: undefined, siblingListing: undefined };
  }
  return {
    transcriptBytes: measureTranscriptBytes(transcriptPath),
    siblingListing: listDirectory(dirname(transcriptPath)),
  };
}

/** A failure as the hook-error log records it: the step that failed, and its code. */
type LoggedFailure = Readonly<Record<'step' | 'code', string>>;

/**
 * Append a failure's block to the hook-error log.
 *
 * @returns `undefined` when it was appended; else that append's own failure.
 */
function logFailure(
  projectDirectory: string,
  time: string,
  failure: LoggedFailure,
  fs: OwnerOnlyAppendFs,
): string | undefined {
  const logged = appendOwnerOnly(
    posix.join(projectDirectory, HOOK_ERROR_LOG),
    `[${time}] pre-compact-observe fail-open\n  step: ${failure.step}\n  code: ${failure.code}\n\n`,
    fs,
  );
  return logged.ok ? undefined : describeFailure('hook-errors log', logged.error);
}

/** One failed append, as stderr names it: the log, the step and the code. */
function describeFailure(log: string, failure: LoggedFailure): string {
  return `${log} append failed at ${failure.step}: ${failure.code}`;
}
