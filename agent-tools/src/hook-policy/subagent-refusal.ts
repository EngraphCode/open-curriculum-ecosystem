import { isErr } from '@oaknational/result';

import { isJsonObject } from '../core/json.js';

import type { PolicyRouteContext } from './dispatcher.js';
import type { PolicyDecision } from './evaluate.js';
import { commandsOfLine } from './command-place.js';
import type { Search } from './file-search.js';
import { unwrapPolicySection } from './policy-snapshot.js';
import type { ActAt } from './protected-files.js';
import { editsOf, loopedEditsOf, searchesFeedingEdits } from './protected-edit.js';
import { overwritesOf } from './protected-overwrite.js';
import { removalsOf } from './protected-removal.js';
import { reachedBy } from './search-reach.js';
import type { ContentChange, ProtectedFiles } from './types.js';

/**
 * Whether a subagent makes the call: its payload carries `agent_id`, whatever the
 * value. `agent_type` says nothing, since a main session started with `--agent`
 * has one too.
 */
function isSubagentCall(hookInput: unknown): boolean {
  return isJsonObject(hookInput) && 'agent_id' in hookInput;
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
    const finding = context.findProtected(path, files.paths, act);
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
export async function subagentEditRefusal(
  changes: readonly ContentChange[],
  context: PolicyRouteContext,
): Promise<PolicyDecision | undefined> {
  if (!isSubagentCall(context.hookInput)) {
    return undefined;
  }
  const files = unwrapPolicySection((await context.getSnapshot()).protectedFiles);
  const acts = changes
    .flatMap(({ filePath, movedFromPath }) => [filePath, movedFromPath])
    .filter((path) => path !== undefined)
    .map((path): ActAt => ({ path, act: 'write' }));
  return refusalOf(acts, files, context);
}

/** The refusal of the first search that would give a protected file to an edit. */
function refusalOfSearch(
  searches: readonly Search[],
  files: ProtectedFiles | undefined,
  context: PolicyRouteContext,
): PolicyDecision | undefined {
  if (files === undefined) {
    return undefined;
  }
  for (const search of searches) {
    const name = reachedBy(search, files.paths, context.findProtected);
    if (name !== undefined) {
      return { kind: 'deny-protected-file', finding: { kind: 'found', name }, files };
    }
  }
  return undefined;
}

/**
 * The refusal of a subagent's command that deletes, moves, edits in place or writes over a
 * protected file, or edits what a search that reaches one finds. Who
 * acts is asked first: for a main session the command is not read again. A
 * malformed list stops no command, so that the list can be mended.
 */
export async function subagentCommandRefusal(
  command: string,
  folder: string | undefined,
  context: PolicyRouteContext,
): Promise<PolicyDecision | undefined> {
  if (!isSubagentCall(context.hookInput)) {
    return undefined;
  }
  const lines = commandsOfLine(command, folder);
  const acts = lines.flatMap((line) => [
    ...line.flatMap((run) => [...removalsOf(run), ...editsOf(run), ...overwritesOf(run)]),
    ...loopedEditsOf(line),
  ]);
  const searches = lines.flatMap(searchesFeedingEdits);
  if (acts.length + searches.length === 0) {
    return undefined;
  }
  const { protectedFiles } = await context.getSnapshot();
  if (isErr(protectedFiles)) {
    return undefined;
  }
  const files = protectedFiles.value;
  return refusalOf(acts, files, context) ?? refusalOfSearch(searches, files, context);
}
