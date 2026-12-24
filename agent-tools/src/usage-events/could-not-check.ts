/**
 * An event that could not be judged, which is a fault of the program or of the
 * rules.
 *
 * @packageDocumentation
 */

import { err, type Result } from '@oaknational/result';

import type { CouldNotRunError } from '../plans/command-result.js';

/**
 * Say that a file could not be checked, and why.
 *
 * @param why - In the program's own words. What an engine or a parser said is
 *   not passed on, since it can quote a value of the event.
 */
export function couldNotCheck(path: string, why: string): Result<never, CouldNotRunError> {
  return err({ name: 'could-not-check', message: `${path} could not be checked: ${why}.` });
}
