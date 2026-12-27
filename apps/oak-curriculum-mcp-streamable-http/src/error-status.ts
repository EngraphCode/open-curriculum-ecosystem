/** The HTTP status that an error stands for: the one it is logged with, and answered with. */

const DEFAULT_STATUS = 500;

function isErrorStatus(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 400 && value <= 599;
}

/** The error's own `status` or `statusCode` where that is a 4xx or 5xx, else 500. */
export function readErrorStatus(error: unknown): number {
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
