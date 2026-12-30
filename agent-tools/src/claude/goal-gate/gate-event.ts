/**
 * One event of the goal gate: a call that starts an agent, judged and written into the log.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { ok, type Result } from '@oaknational/result';

import { PRE_TOOL_USE_EVENT_NAME, type PreToolUseDenyResponse } from '../../hook-policy/types.js';
import { isLedByAnother } from '../alignment-check/lead-session.js';
import type { CheckPorts } from '../alignment-check/ports.js';
import { FOLDER } from '../alignment-check/settings.js';
import { parseGoal, type GoalInHand } from './goal-in-hand.js';
import { GOAL_FILE, OPEN_DRIFT_FILE, STARTS_FILE } from './index-of-files.js';
import { judgeStart, namedBy } from './judge.js';
import { openPieces } from './open-drift.js';
import { workPlanPath, type PlanTexts } from './plan-link.js';
import { readStart, type StartCall } from './start-call.js';
import { cutLog, startLine } from './starts.js';

/** What the gate takes from the computer. */
export interface GatePorts extends Pick<CheckPorts, 'now' | 'readText' | 'writeText' | 'alone'> {
  /** Add to the end of a file, and make it and the folders above it where they are missing. */
  readonly appendText: (path: string, text: string) => void;
}

/**
 * Judge one start.
 *
 * @remarks
 * It binds the session that the goal in hand names and the one that holds the Lead's claim, with every
 * agent inside them. Any other session passes, and is not logged.
 *
 * @param payload - The hook's payload, as text.
 * @returns What the hook prints: nothing for a pass, or the refusal. An error where the payload cannot be
 *   read, for which the hook must fail.
 */
export function gateAtEvent(
  payload: string,
  checkout: string,
  ports: GatePorts,
): Result<string, string> {
  const start = readStart(payload);
  if (!start.ok) {
    return start;
  }
  const goal = parseGoal(ports.readText(posix.join(checkout, GOAL_FILE)));
  const inHand = goal.ok ? goal.value : undefined;
  if (!isBound(start.value.session, inHand, checkout, ports)) {
    return ok('');
  }
  const verdict = judgeStart(start.value, {
    goal,
    drift: openPieces(ports.readText(posix.join(checkout, OPEN_DRIFT_FILE))),
    plans: planTexts(start.value, inHand, ports),
  });
  keepStart(start.value, verdict.ok, checkout, ports);
  return ok(verdict.ok ? '' : `${JSON.stringify(refusal(verdict.error))}\n`);
}

function isBound(
  session: string | undefined,
  goal: GoalInHand | undefined,
  checkout: string,
  ports: GatePorts,
): boolean {
  if (session === undefined) {
    return false;
  }
  if (goal !== undefined && session.startsWith(goal.session)) {
    return true;
  }
  // No session has an empty id, so this one is led by another exactly where some session holds the claim.
  const isClaimed = isLedByAnother(checkout, '', ports);
  return isClaimed && !isLedByAnother(checkout, session, ports);
}

function planTexts(
  { workPlan }: StartCall,
  goal: GoalInHand | undefined,
  { readText }: GatePorts,
): PlanTexts {
  return goal === undefined || workPlan === undefined
    ? { delivery: undefined, work: undefined }
    : { delivery: readText(goal.plan), work: readText(workPlanPath(goal.plan, workPlan)) };
}

function keepStart(start: StartCall, allowed: boolean, checkout: string, ports: GatePorts): void {
  const { type, description } = start;
  const file = posix.join(checkout, STARTS_FILE);
  const at = ports.now().toISOString();
  ports.appendText(file, startLine({ at, type, description, named: namedBy(start), allowed }));
  ports.alone(posix.join(checkout, FOLDER, 'starts-lock'), () => {
    const cut = cutLog(ports.readText(file) ?? '');
    if (cut !== undefined) {
      ports.writeText(file, cut);
    }
  });
}

function refusal(reason: string): PreToolUseDenyResponse {
  return {
    hookSpecificOutput: {
      hookEventName: PRE_TOOL_USE_EVENT_NAME,
      permissionDecision: 'deny',
      permissionDecisionReason: reason,
    },
  };
}
