/**
 * What an engine threw, as an error of this package.
 */

import type { GraphError, GraphErrorKind } from './types.js';

/**
 * Keep what an engine threw as the cause of an error, and say what was being
 * done when it did.
 */
export function engineFailure(
  thrown: unknown,
  doing: string,
  kind: GraphErrorKind = 'engine-failed',
): GraphError {
  const cause = thrown instanceof Error ? thrown : new Error(String(thrown));
  return { kind, message: `${doing}: ${cause.message}`, cause };
}
