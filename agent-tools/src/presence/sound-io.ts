/**
 * The short sound that says a session needs the human engineer.
 *
 * @packageDocumentation
 */

import { type Result } from '@oaknational/result';

import { runBriefly } from './run-briefly.js';

/** Longer than the sound lasts. A hook that runs beside its session has no time limit of its own. */
const LIMIT_MS = 5000;

/** Play it once, to its end. */
export function playSound(): Result<string, Error> {
  return runBriefly('/usr/bin/afplay', ['/System/Library/Sounds/Glass.aiff'], LIMIT_MS);
}
