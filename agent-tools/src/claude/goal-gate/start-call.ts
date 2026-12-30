/**
 * One call that starts an agent, as the harness tells it to the gate, and what the call names.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { typeSafeValues } from '@oaknational/type-helpers';
import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';

/**
 * The payload. A field of the call in another form counts as missing: the hook runs in every session, and
 * must not stop one that it does not bind, while one that it binds is refused for want of a plan.
 */
const payloadSchema = z.object({
  session_id: z.string().optional(),
  tool_name: z.string(),
  tool_input: z.looseObject({
    subagent_type: z.string().optional().catch(undefined),
    description: z.string().catch(''),
    prompt: z.string().catch(''),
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

/** The tool that starts a whole fleet, which has no prompt of its own. */
const WORKFLOW = 'Workflow';

/** The line that names a work plan. In a workflow's script it may stand in a comment. */
const WORK_PLAN_LINE = /^[ \t]*(?:\/\/[ \t]*)?Work plan:[ \t]*`?(?<name>\w[\w.-]*\.ttl)`?[ \t]*$/mu;

/** The line that names a goal. */
const GOAL_LINE = /^[ \t]*Goal:[ \t]*(?<goal>\d+)[ \t]*$/mu;

/** One start of an agent. */
export interface StartCall {
  /** The session that the call is made in, also where one of its agents makes it. */
  readonly session: string | undefined;
  readonly type: string;
  readonly description: string;
  /** The file name of the work plan that it names. */
  readonly workPlan: string | undefined;
  /** The number of the goal that it names. */
  readonly goal: number | undefined;
}

/** Read the payload of the hook, or say that it is none. */
export function readStart(payload: string): Result<StartCall, string> {
  const parsed = payloadSchema.safeParse(parseJsonLine(payload));
  if (!parsed.success) {
    return err('the goal gate was given no payload that it can read');
  }
  const { session_id: session, tool_name: tool, tool_input: input } = parsed.data;
  const { description, prompt, subagent_type: type = WITHOUT_TYPE } = input;
  return ok(
    tool === WORKFLOW
      ? {
          session,
          type: WORKFLOW,
          description: aboutWorkflow(input),
          ...namedIn(textsIn(input).join('\n')),
        }
      : { session, type, description, ...namedIn(prompt) },
  );
}

/** What a workflow is for: the check places its start by these words, and has nothing else to go by. */
function aboutWorkflow({ description, script, name, scriptPath }: ToolInput): string {
  const inScript = SCRIPT_DESCRIPTION.exec(script)?.groups?.words ?? '';
  return [description, inScript, name, scriptPath].find((words) => words !== '') ?? '';
}

/** What the words that an agent is started with name. */
function namedIn(words: string): Pick<StartCall, 'workPlan' | 'goal'> {
  const goal = GOAL_LINE.exec(words)?.groups?.goal;
  return {
    workPlan: WORK_PLAN_LINE.exec(words)?.groups?.name,
    goal: goal === undefined ? undefined : Number(goal),
  };
}

/** Every text in a value, however deep: a workflow takes its words in its script or its arguments. */
function textsIn(value: unknown): readonly string[] {
  if (typeof value === 'string') {
    return [value];
  }
  return typeof value === 'object' && value !== null ? typeSafeValues(value).flatMap(textsIn) : [];
}
