/**
 * The one line that the session-title hook logs when it fails.
 *
 * @remarks
 * The hook reads each message that is sent to a session, so nothing that came
 * with a failure is logged but its kind, and a kind is logged only where it is
 * one of those listed here: an error's message, name and code can all carry the
 * input. Dependency-free: the hook's starter file loads this from source before
 * any build exists.
 *
 * @packageDocumentation
 */

const KNOWN_NAMES: ReadonlySet<string> = new Set([
  'Error',
  'RangeError',
  'ReferenceError',
  'SyntaxError',
  'TypeError',
]);

const KNOWN_CODES: ReadonlySet<string> = new Set([
  'EACCES',
  'EAGAIN',
  'EPIPE',
  'ERR_MODULE_NOT_FOUND',
]);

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
 * @param error - What was thrown, if anything was.
 */
export function sessionTitleErrorLine(
  nowIso: string,
  failure: SessionTitleFailure,
  error?: unknown,
): string {
  const kind = error === undefined ? '' : ` (${kindOf(error)})`;
  return `[${nowIso}] session-title: ${failure}${kind}\n`;
}

function kindOf(error: unknown): string {
  if (!(error instanceof Error)) {
    return 'unknown';
  }
  const name = KNOWN_NAMES.has(error.name) ? error.name : undefined;
  const code =
    'code' in error && typeof error.code === 'string' && KNOWN_CODES.has(error.code)
      ? error.code
      : undefined;
  return [name, code].filter((part) => part !== undefined).join(' ') || 'unknown';
}
