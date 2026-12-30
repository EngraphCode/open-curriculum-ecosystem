/**
 * One event of the Lead Coordinator's session, which the hook asks for a check at.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import type { CheckInput, CheckPorts } from './ports.js';
import { runAlignmentCheck } from './run.js';

/** The one field of the payload that is read. A payload of the main session does not have it. */
const payloadSchema = z.object({ agent_id: z.string().optional() });

/**
 * Make the check if one is due, and the event is of the main session.
 *
 * @param payload - The hook's payload, as text.
 * @returns What to tell the session, or `undefined` where there is nothing to tell.
 */
export async function checkAtEvent(
  payload: string,
  input: CheckInput,
  ports: CheckPorts,
): Promise<string | undefined> {
  if (!servesMainSession(payload)) {
    return undefined;
  }
  const outcome = await runAlignmentCheck(input, ports);
  return outcome.kind === 'told' ? outcome.message : undefined;
}

/** Whether the event is of the main session, and not of an agent that it started. */
function servesMainSession(text: string): boolean {
  const payload = payloadSchema.safeParse(parseJsonLine(text));
  return payload.success && payload.data.agent_id === undefined;
}
