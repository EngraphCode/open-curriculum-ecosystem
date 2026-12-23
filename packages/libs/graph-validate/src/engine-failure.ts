/**
 * What an engine threw, as an error of this package.
 */

import type { GraphError, GraphErrorName } from './types.js';

/**
 * Keep what an engine threw as the cause of an error, and say what was being
 * done when it did.
 */
export function engineFailure(
  thrown: unknown,
  doing: string,
  name: GraphErrorName = 'engine-failed',
): GraphError {
  const cause = thrown instanceof Error ? thrown : new Error(String(thrown));
  return { name, message: `${doing}: ${cause.message}`, cause };
}
