/**
 * What the human engineer last said about being here: one empty file while they are away.
 *
 * @packageDocumentation
 */

import { mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';

import { mapErr, type Result } from '@oaknational/result';

import { attempt } from '../core/attempt.js';
import { errorCodeOf } from '../core/error-code.js';

/**
 * The file that stands while they are away, in the user's state directory: `$XDG_STATE_HOME` if it is
 * an absolute path, or `.local/state` in their home. One answer serves the whole computer.
 */
export function resolveSaidAwayFile(
  env: { readonly XDG_STATE_HOME?: string },
  home: string,
): string {
  const named = env.XDG_STATE_HOME;
  const stateHome =
    named !== undefined && isAbsolute(named) ? named : join(home, '.local', 'state');
  return join(stateHome, 'practice-presence', 'said-away');
}

/** Whether the file stands. */
export function readSaidAway(file: string): Result<boolean, Error> {
  return byCode(attempt(() => statSync(file, { throwIfNoEntry: false }) !== undefined));
}

/** Write the file, or remove it. */
export function recordSaidAway(file: string, saidAway: boolean): Result<void, Error> {
  return byCode(
    attempt(() => {
      if (saidAway) {
        mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
        writeFileSync(file, '', { mode: 0o600 });
      } else {
        rmSync(file, { force: true });
      }
    }),
  );
}

/** A failure by its code alone: Node's message names the file, and with it the person's home. */
function byCode<T>(result: Result<T, Error>): Result<T, Error> {
  return mapErr(result, (error) => new Error(errorCodeOf(error) ?? 'no error code'));
}
