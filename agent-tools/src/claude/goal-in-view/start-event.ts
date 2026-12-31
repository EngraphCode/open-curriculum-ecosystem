/**
 * One start of an agent: what the Lead Coordinator is shown beside it, and its line in the log.
 *
 * @remarks
 * It refuses nothing. A program can see what a start names, and not whether the work is worth doing: that
 * is for the Lead to judge, with the goal, its plan and the last judgement of the work in view.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { ok, type Result } from '@oaknational/result';

import { attempt } from '../../core/attempt.js';
import { PRE_TOOL_USE_EVENT_NAME } from '../../hook-policy/types.js';
import { isLedByAnother } from '../alignment-check/lead-session.js';
import type { CheckPorts } from '../alignment-check/ports.js';
import { FOLDER } from '../alignment-check/settings.js';
import { parseGoal } from './goal-in-hand.js';
import { GOAL_FILE, STARTS_FILE } from './index-of-files.js';
import { readStart, type StartCall } from './start-call.js';
import { cutLog, startLine } from './starts.js';
import { viewWords } from './view.js';

/** The agents that check or look up, and do no piece of work: their starts are not logged or answered. */
const NO_PIECE = new Set(['goal-alignment-reporter', 'claude-code-guide', 'web-fetch']);
const NO_PIECE_FAMILY = 'cricket-';

/** What the program takes from the computer. */
export interface StartPorts extends Pick<
  CheckPorts,
  'now' | 'readText' | 'list' | 'writeText' | 'alone'
> {
  /** Add to the end of a file, and make it and the folders above it where they are missing. */
  readonly appendText: (path: string, text: string) => void;
}

/**
 * Show the Lead what a start is measured by, and log the start.
 *
 * @remarks
 * It answers the session that the goal in hand names and the one that holds the Lead's claim, with every
 * agent inside them. Any other session is told nothing, and is not logged.
 *
 * @param payload - The hook's payload, as text.
 * @returns What the hook prints, which never decides on the start: words for the session, or nothing. An
 *   error where the payload cannot be read.
 */
export function startAtEvent(
  payload: string,
  checkout: string,
  ports: StartPorts,
): Result<string, string> {
  const start = readStart(payload);
  if (!start.ok) {
    return start;
  }
  const { session, type } = start.value;
  if (
    NO_PIECE.has(type) ||
    type.startsWith(NO_PIECE_FAMILY) ||
    !isLeads(session, checkout, ports)
  ) {
    return ok('');
  }
  // The words are made first, and a log that cannot be written never hides them.
  const words = viewWords(checkout, ports);
  const kept = attempt(() => {
    keepStart(start.value, checkout, ports);
  });
  const hookSpecificOutput = {
    hookEventName: PRE_TOOL_USE_EVENT_NAME,
    additionalContext: kept.ok
      ? words
      : `${words}The log of starts, ${STARTS_FILE}, could not be written: ${kept.error.message}\n`,
  };
  return ok(`${JSON.stringify({ hookSpecificOutput })}\n`);
}

/** Whether a session is the one that works towards the goal in hand, or holds the Lead's claim. */
function isLeads(session: string | undefined, checkout: string, ports: StartPorts): boolean {
  if (session === undefined) {
    return false;
  }
  const goal = parseGoal(ports.readText(posix.join(checkout, GOAL_FILE)));
  if (goal.ok && goal.value !== undefined && session.startsWith(goal.value.session)) {
    return true;
  }
  // No session has an empty id, so this one is led by another exactly where some session holds the claim.
  const isClaimed = isLedByAnother(checkout, '', ports);
  return isClaimed && !isLedByAnother(checkout, session, ports);
}

function keepStart({ type, description }: StartCall, checkout: string, ports: StartPorts): void {
  const file = posix.join(checkout, STARTS_FILE);
  ports.appendText(file, startLine({ at: ports.now().toISOString(), type, description }));
  ports.alone(posix.join(checkout, FOLDER, 'starts-lock'), () => {
    const cut = cutLog(ports.readText(file) ?? '');
    if (cut !== undefined) {
      ports.writeText(file, cut);
    }
  });
}
