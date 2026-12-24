import { isJsonObject } from '../core/json.js';

import type { PolicyRouteContext } from './dispatcher.js';
import type { PolicyDecision } from './evaluate.js';
import { unwrapPolicySection } from './policy-snapshot.js';
import type { ContentChange } from './types.js';

/**
 * Whether a subagent makes the call: its payload carries `agent_id`, whatever the
 * value. `agent_type` says nothing, since a main session started with `--agent`
 * has one too.
 */
function isSubagentCall(hookInput: unknown): boolean {
  return isJsonObject(hookInput) && 'agent_id' in hookInput;
}

/**
 * The refusal of a subagent's change to a protected file, a moved file's source
 * included. Who acts is asked first: for a main session neither the list nor the
 * disk is read, so a malformed list never stops the session that would mend it.
 */
export async function subagentRefusal(
  changes: readonly ContentChange[],
  context: PolicyRouteContext,
): Promise<PolicyDecision | undefined> {
  if (!isSubagentCall(context.hookInput)) {
    return undefined;
  }
  const files = unwrapPolicySection((await context.getSnapshot()).protectedFiles);
  if (files === undefined) {
    return undefined;
  }
  const name = changes
    .flatMap(({ filePath, movedFromPath }) => [filePath, movedFromPath])
    .map((path) => (path === undefined ? undefined : context.protectedNameOf(path, files.paths)))
    .find((found) => found !== undefined);
  return name === undefined ? undefined : { kind: 'deny-protected-file', name, files };
}
