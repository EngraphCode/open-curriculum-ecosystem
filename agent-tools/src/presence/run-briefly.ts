/**
 * Run a program that must not hold its caller up.
 *
 * @packageDocumentation
 */

import { spawnSync, type SpawnSyncReturns } from 'node:child_process';

import { err, ok, type Result } from '@oaknational/result';

import { errorCodeOf } from '../core/error-code.js';

/** Why a run failed, where the error in starting or stopping the program carries no code. */
export const COULD_NOT_BE_RUN = 'it could not be run';

/** What a program prints. One that does not end within `limit` milliseconds is killed, and fails. */
export function runBriefly(
  program: string,
  args: readonly string[],
  limit: number,
): Result<string, Error> {
  const run = spawnSync(program, args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    timeout: limit,
    killSignal: 'SIGKILL',
  });
  const failure = failureOf(run);
  return failure === undefined ? ok(run.stdout) : err(new Error(failure));
}

/** Why a run failed, or `undefined`. An error is given by its code, since its message holds a path. */
export function failureOf({
  error,
  status,
  signal,
}: Pick<SpawnSyncReturns<string>, 'error' | 'status' | 'signal'>): string | undefined {
  if (error !== undefined) {
    return errorCodeOf(error) ?? COULD_NOT_BE_RUN;
  }
  return status === 0 ? undefined : `ended with ${String(status ?? signal)}`;
}
