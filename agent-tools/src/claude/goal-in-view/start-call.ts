/**
 * One call that starts an agent, as the harness tells it to the hook.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';

/**
 * The payload. A field of the call in another form counts as missing, so that the start is still answered.
 */
const payloadSchema = z.object({
  session_id: z.string().optional(),
  tool_name: z.string(),
  tool_input: z.object({
    subagent_type: z.string().optional().catch(undefined),
    description: z.string().catch(''),
    name: z.string().catch(''),
    script: z.string().catch(''),
    scriptPath: z.string().catch(''),
  }),
});

/** What the call of a tool holds. */
type ToolInput = z.infer<typeof payloadSchema>['tool_input'];

/** The description that a workflow's script gives of itself. */
const SCRIPT_DESCRIPTION = /\bdescription:\s*(?<quote>['"`])(?<words>.*?)\k<quote>/u;

/** The type that the harness gives an agent for which none is named. */
const WITHOUT_TYPE = 'general-purpose';

/** The tool that starts a whole fleet, which has no type of its own. */
const WORKFLOW = 'Workflow';

/** One start of an agent. */
export interface StartCall {
  /** The session that the call is made in, also where one of its agents makes it. */
  readonly session: string | undefined;
  readonly type: string;
  readonly description: string;
}

/** Read the payload of the hook, or say that it is none. */
export function readStart(payload: string): Result<StartCall, string> {
  const parsed = payloadSchema.safeParse(parseJsonLine(payload));
  if (!parsed.success) {
    return err('the goal in view was given no payload that it can read');
  }
  const { session_id: session, tool_name: tool, tool_input: input } = parsed.data;
  const { description, subagent_type: type = WITHOUT_TYPE } = input;
  return ok(
    tool === WORKFLOW
      ? { session, type: WORKFLOW, description: aboutWorkflow(input) }
      : { session, type, description },
  );
}

/** What a workflow is for: the check places its start by these words, and has nothing else to go by. */
function aboutWorkflow({ description, script, name, scriptPath }: ToolInput): string {
  const inScript = SCRIPT_DESCRIPTION.exec(script)?.groups?.words ?? '';
  return [description, inScript, name, scriptPath].find((words) => words !== '') ?? '';
}
