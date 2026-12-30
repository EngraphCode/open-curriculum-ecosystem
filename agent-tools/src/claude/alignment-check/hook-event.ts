/**
 * One event of the Lead Coordinator's session, which the hook asks for a check at.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import { isLedByAnother } from './lead-session.js';
import type { CheckInput, CheckPorts } from './ports.js';
import { runAlignmentCheck } from './run.js';
import { LEFT_TO_THE_LEAD_MS } from './schedule.js';

/** The fields of the payload that are read. */
const payloadSchema = z.object({
  /** The agent that the event is of. A payload of the main session does not have it. */
  agent_id: z.string().optional(),
  session_id: z.string().optional(),
});

/**
 * Make the check if one is due, and the event is of the main session.
 *
 * @remarks
 * A session that is not the Lead's, such as one that a former Lead left open, has the hook too. It makes
 * the check only once that is late, so that it does not take the report from the Lead, and a claim whose
 * session is gone delays a report and never stops it.
 *
 * @param payload - The hook's payload, as text.
 * @returns What to tell the session, or `undefined` where there is nothing to tell.
 */
export async function checkAtEvent(
  payload: string,
  input: CheckInput,
  ports: CheckPorts,
): Promise<string | undefined> {
  const event = payloadSchema.safeParse(parseJsonLine(payload));
  if (!event.success || event.data.agent_id !== undefined) {
    return undefined;
  }
  const { session_id: sessionId } = event.data;
  const leaveToLead = sessionId !== undefined && isLedByAnother(input.checkout, sessionId, ports);
  const outcome = await runAlignmentCheck(input, ports, leaveToLead ? LEFT_TO_THE_LEAD_MS : 0);
  return outcome.kind === 'told' ? outcome.message : undefined;
}
