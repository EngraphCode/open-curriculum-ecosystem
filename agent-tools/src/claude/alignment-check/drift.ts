/**
 * The record of the drift that a report names, which holds off new agents until each piece has an answer.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { failureAsError } from '../../core/failure-as-error.js';
import { parseGoal } from '../goal-gate/goal-in-hand.js';
import { GOAL_FILE, OPEN_DRIFT_FILE } from '../goal-gate/index-of-files.js';
import { openPieces, withReport } from '../goal-gate/open-drift.js';
import { ANSWER_COMMAND } from '../goal-gate/refusals.js';
import type { CheckPorts } from './ports.js';
import { FOLDER } from './settings.js';

/** A report, and the file that it is kept in, from the checkout's root. */
export interface KeptReport {
  readonly text: string;
  readonly keptIn: string;
}

/** The numbers of the pieces that wait for an answer. */
type Waiting = Result<readonly number[], string>;

/**
 * Record the drift that a report names.
 *
 * @returns What the session is told of the drift that waits for an answer; empty where none does. A fault is
 *   told there too, and never thrown: the report has been made, and must reach the session.
 */
export function recordDrift(
  checkout: string,
  report: KeptReport,
  ports: Pick<CheckPorts, 'readText' | 'writeText' | 'alone'>,
): string {
  const waiting = record(checkout, report, ports);
  if (!waiting.ok) {
    const why = waiting.error.replaceAll(/\s+/gu, ' ');
    return `The drift in this report could not be recorded: ${why}. Act on each piece of it all the same.\n`;
  }
  return waiting.value.length === 0
    ? ''
    : `Drift is open, and no agent starts until each piece has an answer: ${waiting.value.join(', ')}, in ${OPEN_DRIFT_FILE}. Act on each, then answer it: ${ANSWER_COMMAND}.\n`;
}

/** Write the open drift anew, alone with it, since an answer writes the same file. */
function record(
  checkout: string,
  report: KeptReport,
  ports: Pick<CheckPorts, 'readText' | 'writeText' | 'alone'>,
): Waiting {
  const file = posix.join(checkout, OPEN_DRIFT_FILE);
  const goal = parseGoal(ports.readText(posix.join(checkout, GOAL_FILE)));
  let waiting: Waiting = err('an answer is being written at this very moment');
  try {
    ports.alone(posix.join(checkout, FOLDER, 'open-drift-lock'), () => {
      const goalInHand = goal.ok ? goal.value?.goal : undefined;
      const text = withReport(ports.readText(file), report, goalInHand);
      ports.writeText(file, text);
      const pieces = openPieces(text);
      waiting = pieces.ok ? ok(pieces.value.map(({ piece }) => piece)) : pieces;
    });
  } catch (error) {
    return err(failureAsError(error, OPEN_DRIFT_FILE).message);
  }
  return waiting;
}
