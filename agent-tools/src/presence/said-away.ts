/**
 * What the human engineer last said about being here: one empty file while they are away.
 *
 * @packageDocumentation
 */

import { mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { type Result } from '@oaknational/result';

import { nonBlankString } from '../core/json-narrowing.js';
import { attempt } from '../core/attempt.js';

/**
 * The file that stands while they are away, in the user's state directory: `$XDG_STATE_HOME`, or
 * `.local/state` in their home. One answer serves the whole computer.
 */
export function resolveSaidAwayFile(
  env: { readonly XDG_STATE_HOME?: string },
  home: string,
): string {
  const stateHome = nonBlankString(env.XDG_STATE_HOME) ?? join(home, '.local', 'state');
  return join(stateHome, 'practice-presence', 'said-away');
}

/** Whether the file stands. */
export function readSaidAway(file: string): Result<boolean, Error> {
  return attempt(() => statSync(file, { throwIfNoEntry: false }) !== undefined);
}

/** Write the file, or remove it. */
export function recordSaidAway(file: string, saidAway: boolean): Result<void, Error> {
  return attempt(() => {
    if (saidAway) {
      mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
      writeFileSync(file, '', { mode: 0o600 });
    } else {
      rmSync(file, { force: true });
    }
  });
}
