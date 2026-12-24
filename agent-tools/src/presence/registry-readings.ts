/**
 * What `ioreg` prints of the computer's use, parsed at the boundary.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

const NANOSECONDS_IN_A_MILLISECOND = 1_000_000;

/** The time since a key or the mouse was last used, in milliseconds. */
export function parseIdleTime(printed: string): Result<number, Error> {
  const nanoseconds = /"HIDIdleTime" = (\d+)/.exec(printed)?.[1];
  return nanoseconds === undefined
    ? err(new Error('ioreg printed no idle time'))
    : ok(Number(nanoseconds) / NANOSECONDS_IN_A_MILLISECOND);
}

/** Whether the screen is locked. */
export function parseScreenLocked(printed: string): Result<boolean, Error> {
  const locked = /"IOConsoleLocked" = (Yes|No)/.exec(printed)?.[1];
  return locked === undefined
    ? err(new Error('ioreg printed no lock state'))
    : ok(locked === 'Yes');
}
