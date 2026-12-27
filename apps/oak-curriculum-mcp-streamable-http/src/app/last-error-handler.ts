/**
 * The last error handler: it answers a request that failed, and passes
 * nothing on.
 *
 * @remarks
 * It never calls `next`, so the logger is the one place that writes an error,
 * and this handler the one that answers it, not Express's final handler, which
 * writes to stderr and answers in HTML. It is registered after the enriched
 * error logger, which has by then logged the error and set the correlation
 * header.
 *
 * The body takes the shape of this host's other refusals (`not-found.ts`):
 * `{ error }` as JSON. It holds the standard phrase of the status, and nothing
 * of the error or the request.
 *
 * The types are the narrowest the function reads, so a test drives it with a
 * recording response: no listener, no socket.
 */
import { STATUS_CODES } from 'node:http';

/** What the handler writes to. */
export interface ErrorAnswerResponse {
  readonly headersSent: boolean;
  destroy(): unknown;
  status(code: number): { type(name: string): { json(body: unknown): unknown } };
}

const DEFAULT_STATUS = 500;

function isErrorStatus(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 400 && value <= 599;
}

/** The error's own `status` or `statusCode` where that is a 4xx or 5xx, else 500. */
function readErrorStatus(error: unknown): number {
  if (typeof error !== 'object' || error === null) {
    return DEFAULT_STATUS;
  }
  if ('status' in error && isErrorStatus(error.status)) {
    return error.status;
  }
  if ('statusCode' in error && isErrorStatus(error.statusCode)) {
    return error.statusCode;
  }
  return DEFAULT_STATUS;
}

/**
 * Answers with the error's status, or cuts the connection where a response is
 * already under way, so that the client does not take a part for the whole.
 *
 * Express tells an error handler by its four parameters, so `next` stays one,
 * and is checked, though it is never called.
 */
export function lastErrorHandler(
  error: unknown,
  _req: unknown,
  res: ErrorAnswerResponse,
  next: unknown,
): void {
  if (typeof next !== 'function') {
    throw new TypeError('Expected Express to call the last error handler with next');
  }
  if (res.headersSent) {
    res.destroy();
    return;
  }
  const status = readErrorStatus(error);
  // The type is set by name: a route that failed may have left its own.
  res
    .status(status)
    .type('json')
    .json({ error: STATUS_CODES[status] ?? 'Error' });
}
