/**
 * The one line that the session-title hook logs when it fails.
 *
 * @remarks
 * The hook reads each message that is sent to a session, so the line is fixed
 * words: nothing that came with a failure is logged, since an error's message,
 * name and code can all carry the input. Dependency-free: the hook's starter
 * file loads this from source before any build exists.
 *
 * @packageDocumentation
 */

/** What failed, in fixed words. */
export type SessionTitleFailure =
  | 'adapter not built'
  | 'adapter not loaded'
  | 'input not read'
  | 'input not usable'
  | 'title not set';

/**
 * Format the log line for one failure.
 *
 * @param nowIso - The time of the failure.
 * @param failure - What failed.
 */
export function sessionTitleErrorLine(nowIso: string, failure: SessionTitleFailure): string {
  return `[${nowIso}] session-title: ${failure}\n`;
}
