/**
 * The wait after a call that starts an agent, until that agent would be over its limit of minutes.
 *
 * @packageDocumentation
 */

import { ok } from '@oaknational/result';
import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import { agentFolderOf, agentIdsIn, metaOf, transcriptOf } from './agent-files.js';
import { lookAtLimit, type LookPorts, type LookResult } from './look.js';
import { momentsOf } from './rows.js';
import { ALL_LIMITS, limitsOf, untilOverMs } from './settings.js';

const started = z.object({
  tool_name: z.literal('Agent'),
  tool_input: z.object({ subagent_type: z.string().optional() }),
});
const messaged = z.object({
  tool_name: z.literal('SendMessage'),
  transcript_path: z.string(),
  tool_input: z.object({ to: z.string() }),
});
const eventSchema = z.discriminatedUnion('tool_name', [started, messaged]);

const namedInput = z.object({ name: z.string() });

/**
 * Wait until the agent that an event started would be over its limit, and look.
 *
 * @remarks
 * Where the type of the agent is not known, it looks when each limit would be passed, and ends at the
 * first look that has something to tell. So there are three waits at most, and no loop without an end.
 *
 * @param payload - The hook's payload, as text.
 * @param checkout - The whole path of the checkout that the session runs in.
 * @param wait - Waits for so many milliseconds.
 */
export async function lookAtLimits(
  payload: string,
  checkout: string,
  ports: LookPorts,
  wait: (ms: number) => Promise<void>,
): Promise<LookResult> {
  let result: LookResult = ok(undefined);
  let waited = 0;
  for (const until of waitsFor(payload, ports)) {
    await wait(until - waited);
    waited = until;
    result = lookAtLimit(payload, checkout, ports);
    if (!result.ok || result.value !== undefined) {
      return result;
    }
  }
  return result;
}

/** When to look, each in milliseconds from the event. */
function waitsFor(payload: string, ports: LookPorts): readonly number[] {
  const event = eventSchema.safeParse(parseJsonLine(payload)).data;
  if (event?.tool_name === 'Agent') {
    return [untilOverMs(limitsOf(event.tool_input.subagent_type))];
  }
  const type = event && typeOfAddressee(event.tool_input.to, event.transcript_path, ports);
  return (type === undefined ? ALL_LIMITS : [limitsOf(type)]).map(untilOverMs);
}

/** The type of the agent that a message went to, by its id or by the name that it was started with. */
function typeOfAddressee(to: string, transcript: string, ports: LookPorts): string | undefined {
  const folder = agentFolderOf(transcript);
  const ids = agentIdsIn(folder, ports);
  if (ids.includes(to)) {
    return metaOf(folder, to, ports).agentType;
  }
  // The agent may have been started by another agent, so each transcript may hold the call.
  const calls = new Set(
    [transcript, ...ids.map((id) => transcriptOf(folder, id))].flatMap((path) =>
      callsThatNamed(to, ports.readText(path) ?? ''),
    ),
  );
  if (calls.size === 0) {
    return undefined;
  }
  const types = ids
    .map((id) => metaOf(folder, id, ports))
    .flatMap(({ toolUseId, agentType }) =>
      toolUseId !== undefined && calls.has(toolUseId) ? [agentType] : [],
    );
  // One name given to agents of several types tells no type.
  return new Set(types).size === 1 ? types[0] : undefined;
}

/** The ids of the calls that started an agent by this name. */
function callsThatNamed(name: string, transcript: string): readonly string[] {
  const rows = transcript.split('\n').filter((line) => line.includes('"Agent"'));
  return momentsOf(rows.join('\n')).flatMap((moment) =>
    moment.kind === 'turn'
      ? moment.calls
          .filter(
            (call) => call.name === 'Agent' && namedInput.safeParse(call.input).data?.name === name,
          )
          .map(({ id }) => id)
      : [],
  );
}
