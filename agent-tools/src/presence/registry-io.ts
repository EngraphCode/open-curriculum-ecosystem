/**
 * The Mac's own readings of its use, from `ioreg`, which needs no special right.
 *
 * @packageDocumentation
 */

import { type Result } from '@oaknational/result';

import { parseIdleTime, parseScreenLocked } from './registry-readings.js';
import { runBriefly } from './run-briefly.js';

/** Fifty times what a reading takes, and short enough that no caller is held up for long. */
const TIMEOUT_MS = 1000;

/** The time since a key or the mouse was last used here, in milliseconds. */
export function readIdleTime(): Result<number, Error> {
  const printed = registry(['-c', 'IOHIDSystem', '-k', 'HIDIdleTime']);
  return printed.ok ? parseIdleTime(printed.value) : printed;
}

/** Whether the screen is locked. */
export function readScreenLocked(): Result<boolean, Error> {
  const printed = registry(['-k', 'IOConsoleLocked']);
  return printed.ok ? parseScreenLocked(printed.value) : printed;
}

function registry(selection: readonly string[]): Result<string, Error> {
  return runBriefly('/usr/sbin/ioreg', ['-r', '-d', '1', ...selection], TIMEOUT_MS);
}
