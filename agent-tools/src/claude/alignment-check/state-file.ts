/**
 * The file that holds what is remembered from one goal alignment check to the next.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { CheckPorts } from './ports.js';
import { type CheckState, parseState } from './schedule.js';
import { FOLDER } from './settings.js';

/** The state that a checkout remembers, or `undefined` where there is none that can be read. */
export function readState(
  checkout: string,
  ports: Pick<CheckPorts, 'readText'>,
): CheckState | undefined {
  return parseState(ports.readText(stateFile(checkout)));
}

/** Remember a state. A write that fails throws. */
export function writeState(
  checkout: string,
  state: CheckState,
  ports: Pick<CheckPorts, 'writeText'>,
): void {
  ports.writeText(stateFile(checkout), `${JSON.stringify(state)}\n`);
}

function stateFile(checkout: string): string {
  return posix.join(checkout, FOLDER, 'state.json');
}
