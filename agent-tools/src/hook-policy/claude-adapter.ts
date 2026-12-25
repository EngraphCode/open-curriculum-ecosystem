import { isAbsolute, resolve } from 'node:path';

import { isJsonObject } from '../core/json.js';

import { cloneHasBot } from './bot-presence.js';
import { extractBashCommand } from './blocked-patterns.js';
import type { PolicyRoute, PolicyRouteContext } from './dispatcher.js';
import { evaluateBashCommand, evaluateContentChanges, type PolicyDecision } from './evaluate.js';
import { extractContentChanges, resolveContentPair } from './hook-input.js';
import { REPO_ROOT } from './policy-loader.js';
import { unwrapPolicySection } from './policy-snapshot.js';
import { subagentEditRefusal, subagentCommandRefusal } from './subagent-refusal.js';
import type { ScopedContentBlockGroup } from './types.js';
import { notingUnjudgedKinds } from './unjudged-kinds.js';

/**
 * The three production PreToolUse routes for the Claude hook contract (which
 * Copilot CLI inherits).
 *
 * Matching is SHAPE-BASED everywhere; `tool_name` is never consulted — the
 * recorded regression fixtures include tool_name-less payloads on every
 * route. Each predicate mirrors the precondition of the existing tested
 * extraction function its route reuses, so a payload matches a route exactly
 * when that route's extraction can succeed structurally:
 *
 * - bash: any container in [`tool_input`, `toolInput`, root, `parameters`]
 *   is an object with a string `command` — `extractBashCommand`'s exact
 *   precondition, including the legacy container variants.
 * - claude-content: the container `resolveInput` would choose
 *   (`tool_input` object, then `toolInput` object, then root) carries a
 *   string `new_string` or string `content` — `extractContentChange`'s
 *   precondition.
 * - copilot-compat-string: `tool_input` is a string — the observed Copilot
 *   CLI inherited-hook shape (`extractContentChanges`' string arm). Patch
 *   validity is deliberately NOT part of the match: a malformed program must
 *   select this route and then fail closed in evaluation.
 *
 * Real payloads are disjoint across routes; synthetic payloads matching two
 * or more routes fail closed via the dispatcher's match count.
 *
 * @packageDocumentation
 */

/** True when a candidate container is an object carrying a string `command`. */
function containerHasCommand(container: unknown): boolean {
  return isJsonObject(container) && typeof container.command === 'string';
}

/** Shape predicate for the bash route — `extractBashCommand`'s precondition. */
function matchesBashShape(hookInput: unknown): boolean {
  if (!isJsonObject(hookInput)) {
    return false;
  }
  // Precedence-free ANY over the same container list extractBashCommand
  // probes: match asks "can the extraction succeed", not "which container".
  return [hookInput.tool_input, hookInput.toolInput, hookInput, hookInput.parameters].some(
    containerHasCommand,
  );
}

/** Whether one candidate container carries writable content. */
function containerHasWritableContent(container: unknown): boolean {
  return (
    isJsonObject(container) &&
    (typeof container.new_string === 'string' || typeof container.content === 'string')
  );
}

/**
 * Shape predicate for the content route — a deliberate SAFETY
 * OVER-APPROXIMATION of `extractContentChange`'s precondition.
 *
 * `resolveInput` (hook-input.ts) picks one container by precedence
 * (`tool_input` object, then `toolInput`, then the root), so a payload whose
 * chosen container lacks writable content makes extraction throw even when a
 * lower container carries `new_string`. Matching only the chosen container
 * would let such a payload fall to another route and be answered without any
 * content check; matching ANY container instead means it either fails closed
 * in extraction (one route matched) or fails closed on ambiguity (two routes
 * matched) — both the pre-unification behaviour. Over-approximating a
 * fail-closed predicate can only add refusals, never allowances.
 */
function matchesClaudeContentShape(hookInput: unknown): boolean {
  if (!isJsonObject(hookInput)) {
    return false;
  }
  return [hookInput.tool_input, hookInput.toolInput, hookInput].some(containerHasWritableContent);
}

/** Shape predicate for the compat route — `extractContentChanges`' string arm. */
function matchesCompatStringShape(hookInput: unknown): boolean {
  return isJsonObject(hookInput) && typeof hookInput.tool_input === 'string';
}

/**
 * Evaluate the payload as a Bash command: injected `bashPatterns` win, and
 * only an un-injected section touches the memoised snapshot. The command runs in
 * the payload's working directory, which can be another checkout than the hook's.
 * A command that the patterns pass is then asked about the files that no subagent changes.
 */
async function evaluateBashRoute(context: PolicyRouteContext): Promise<PolicyDecision> {
  const command = extractBashCommand(context.hookInput);
  const patterns =
    context.bashPatterns ?? unwrapPolicySection((await context.getSnapshot()).bashPatterns);
  const cwd = payloadCwd(context.hookInput);
  const folder = cwd !== undefined && isAbsolute(cwd) ? cwd : undefined;
  const decision = evaluateBashCommand(command, patterns, () => cloneHasBot(REPO_ROOT), {
    folder,
    primary: context.primaryCheckout,
    closed: context.closedRepositories,
    hooks: context.checkoutHooks,
  });
  const refusal =
    decision.kind === 'allow' ? await subagentCommandRefusal(command, folder, context) : undefined;
  return refusal ?? notingUnjudgedKinds(decision, context, REPO_ROOT);
}

/**
 * Resolve the two content policy sections through the injection overlay:
 * injected sections win, and the snapshot is consulted only when a needed
 * section is un-injected. Flat patterns unwrap before scoped blocks,
 * preserving the per-section load error precedence of the runner this
 * supersedes.
 */
async function resolveContentSections(context: PolicyRouteContext): Promise<{
  readonly patterns: readonly string[];
  readonly blocks: readonly ScopedContentBlockGroup[];
}> {
  if (context.contentPatterns !== undefined && context.scopedBlocks !== undefined) {
    return { patterns: context.contentPatterns, blocks: context.scopedBlocks };
  }
  const snapshot = await context.getSnapshot();
  const patterns = context.contentPatterns ?? unwrapPolicySection(snapshot.contentPatterns);
  const blocks = context.scopedBlocks ?? unwrapPolicySection(snapshot.scopedBlocks);
  return { patterns, blocks };
}

/**
 * Evaluate every content change the payload carries (a Claude object payload
 * yields one; a Copilot `apply_patch` program yields one per file section).
 * Extraction runs before any policy load so a malformed payload fails closed
 * without touching the snapshot — the runner's observable order. A subagent's
 * change to a protected file is refused before any content is read.
 */
async function evaluateContentRoute(context: PolicyRouteContext): Promise<PolicyDecision> {
  const cwd = payloadCwd(context.hookInput);
  // Every check reads one placement of the file.
  const placedFiles = extractContentChanges(context.hookInput).map((change) => ({
    ...change,
    filePath: placePath(change.filePath, cwd),
    priorFilePath: placePath(change.priorFilePath, cwd),
    movedFromPath: placePath(change.movedFromPath, cwd),
  }));
  const refusal = await subagentEditRefusal(placedFiles, context);
  if (refusal !== undefined) {
    return refusal;
  }
  const changes = placedFiles.map((placed) => {
    const { newContent, priorContent } = resolveContentPair(placed, context.readPriorContent);
    return { newContent, priorContent, filePath: placed.filePath };
  });
  const { patterns, blocks } = await resolveContentSections(context);
  // The disk is asked which repository a file is in only when a block can use the answer.
  const placedChanges = blocks.some((group) => group.excludes_other_repositories === true)
    ? changes.map((change) => ({
        ...change,
        inOtherRepository: inOtherRepository(change, context),
      }))
    : changes;
  // The repo root anchors the blocks' root-anchored scopes; a path still relative here had
  // no working directory to be placed by and claims no anchored exemption (fail closed).
  return evaluateContentChanges(placedChanges, patterns, blocks, {
    repoRoot: REPO_ROOT,
    relativeIsRepoRelative: false,
  });
}

/**
 * Whether a change's file is in another repository. Only a placed path has a repository to
 * ask about; an unplaced one keeps every block.
 */
function inOtherRepository(
  change: { readonly filePath?: string },
  context: PolicyRouteContext,
): boolean {
  const { filePath } = change;
  return filePath !== undefined && isAbsolute(filePath) && context.isInOtherRepository(filePath);
}

/** The payload's working directory, when the harness supplies one. */
function payloadCwd(hookInput: unknown): string | undefined {
  return isJsonObject(hookInput) && typeof hookInput.cwd === 'string' ? hookInput.cwd : undefined;
}

/**
 * A payload path placed in the file system, trimmed as the tools trim it: an absolute path with its `.` and `..` segments
 * resolved, so the scoping reads it where it lands, never inside a directory it climbs back
 * out of; a relative one (the `apply_patch` program's form) resolved against the payload's
 * working directory when that directory is absolute; otherwise left as it is, for the scoping
 * to read as unplaced. A relative working directory has no place of its own (it would be
 * completed from the hook process's directory, a global read), so it places nothing: fail
 * closed.
 * A path that begins at the home folder is left as it is for the same reason.
 */
export function placePath(
  filePath: string | undefined,
  cwd: string | undefined,
): string | undefined {
  const path = filePath?.trim();
  if (path === undefined || path.startsWith('~/')) {
    return path;
  }
  if (isAbsolute(path)) {
    return resolve(path);
  }
  return cwd === undefined || !isAbsolute(cwd) ? path : resolve(cwd, path);
}

/** The Bash blocked-pattern route, covering all four recorded command containers. */
export const bashRoute: PolicyRoute = {
  name: 'bash',
  matches: matchesBashShape,
  evaluate: evaluateBashRoute,
};

/** The Claude Edit/Write object-payload content route. */
export const claudeContentRoute: PolicyRoute = {
  name: 'claude-content',
  matches: matchesClaudeContentShape,
  evaluate: evaluateContentRoute,
};

/**
 * The Copilot CLI inherited-hook compat route: `tool_input` as a raw
 * `apply_patch` program string (observed live 2026-07-25, CLI 1.0.75),
 * rendered through the Claude-compat renderer. Named so the Copilot vertical
 * extraction is a move, not a disentangle.
 */
export const copilotCompatStringRoute: PolicyRoute = {
  name: 'copilot-compat-string',
  matches: matchesCompatStringShape,
  evaluate: evaluateContentRoute,
};

/** The production route set, in stable declaration order. */
export const claudePolicyRoutes: readonly PolicyRoute[] = [
  bashRoute,
  claudeContentRoute,
  copilotCompatStringRoute,
];
