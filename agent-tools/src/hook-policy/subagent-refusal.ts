import { isErr } from '@oaknational/result';

import { isJsonObject } from '../core/json.js';

import type { PolicyRouteContext } from './dispatcher.js';
import type { PolicyDecision } from './evaluate.js';
import { unwrapPolicySection } from './policy-snapshot.js';
import type { FileAct } from './protected-files.js';
import { removalsIn } from './protected-removal.js';
import type { ContentChange, ProtectedFiles } from './types.js';

/**
 * Whether a subagent makes the call: its payload carries `agent_id`, whatever the
 * value. `agent_type` says nothing, since a main session started with `--agent`
 * has one too.
 */
function isSubagentCall(hookInput: unknown): boolean {
  return isJsonObject(hookInput) && 'agent_id' in hookInput;
}

/** A path, and what a call does there. */
interface ActAt {
  readonly path: string | undefined;
  readonly act: FileAct;
}

/** The refusal of the first act that the list holds something against. */
function refusalOf(
  acts: readonly ActAt[],
  files: ProtectedFiles | undefined,
  context: PolicyRouteContext,
): PolicyDecision | undefined {
  if (files === undefined) {
    return undefined;
  }
  for (const { path, act } of acts) {
    const finding = path === undefined ? path : context.findProtected(path, files.paths, act);
    if (finding !== undefined) {
      return { kind: 'deny-protected-file', finding, files };
    }
  }
  return undefined;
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
  const acts = changes
    .flatMap(({ filePath, movedFromPath }) => [filePath, movedFromPath])
    .map((path): ActAt => ({ path, act: 'write' }));
  return refusalOf(acts, files, context);
}

/**
 * The refusal of a subagent's command that deletes or moves a protected file. Who
 * acts is asked first: for a main session the command is not read again. A
 * malformed list stops no command, so that the list can be mended.
 */
export async function subagentRemovalRefusal(
  command: string,
  folder: string | undefined,
  context: PolicyRouteContext,
): Promise<PolicyDecision | undefined> {
  if (!isSubagentCall(context.hookInput)) {
    return undefined;
  }
  const acts = removalsIn(command, folder);
  if (acts.length === 0) {
    return undefined;
  }
  const { protectedFiles } = await context.getSnapshot();
  return isErr(protectedFiles) ? undefined : refusalOf(acts, protectedFiles.value, context);
}
