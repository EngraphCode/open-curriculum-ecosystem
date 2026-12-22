import fs from 'node:fs/promises';
import path from 'node:path';

import { isJsonObject } from '../../core/json.js';
import { resolveRepoRoot } from '../../core/repo-root.js';
import { writeLine, writeErrorLine } from '../../core/terminal-output.js';

import {
  findMatchersNotBlockingOnFailure,
  findPolicyMatcherDefects,
  findUnroutedGuardCommands,
  type RegisteredHook,
} from './validate-pretooluse-guard-routing-helpers.js';

/**
 * Standalone validator that fails if any `PreToolUse` hook in
 * `.claude/settings.json` runs a dist-built hook-policy guard directly instead
 * of routing through the shim `.claude/hooks/run-pretooluse-guard.mjs`.
 *
 * The shim controls the verdict — fail closed (exit 2) with the cause and the
 * repair for a built-but-broken guard, deliberate loud-and-logged fail open for a
 * not-yet-built one. This gate locks in shim routing, and `onFailure: "block"` on
 * each dispatcher, so neither can be dropped in silence.
 *
 * Wired into root `repo-validators:check`, which `pnpm check` runs at the
 * push hook and CI runs in its static checks, alongside the sibling
 * validators. The commit hook does not run it.
 *
 * @packageDocumentation
 */

const repoRoot = resolveRepoRoot(import.meta.url);

/** Extract the command hooks from one `PreToolUse` matcher group. */
function hooksFromGroup(group: unknown): RegisteredHook[] {
  if (!isJsonObject(group) || !Array.isArray(group.hooks)) {
    return [];
  }
  return group.hooks.flatMap((hook) =>
    isJsonObject(hook) && typeof hook.command === 'string'
      ? [{ command: hook.command, onFailure: hook.onFailure }]
      : [],
  );
}

/** Extract every `PreToolUse` command hook from parsed settings. */
function preToolUseHooks(settings: unknown): RegisteredHook[] {
  if (!isJsonObject(settings) || !isJsonObject(settings.hooks)) {
    return [];
  }
  const groups = settings.hooks.PreToolUse;
  return Array.isArray(groups) ? groups.flatMap(hooksFromGroup) : [];
}

/** Extract `PreToolUse` hooks grouped by matcher name from parsed settings. */
function preToolUseHooksByMatcher(settings: unknown): Map<string, readonly RegisteredHook[]> {
  const byMatcher = new Map<string, readonly RegisteredHook[]>();
  if (!isJsonObject(settings) || !isJsonObject(settings.hooks)) {
    return byMatcher;
  }
  const groups = settings.hooks.PreToolUse;
  if (!Array.isArray(groups)) {
    return byMatcher;
  }
  for (const group of groups) {
    if (isJsonObject(group) && typeof group.matcher === 'string') {
      const existing = byMatcher.get(group.matcher) ?? [];
      byMatcher.set(group.matcher, [...existing, ...hooksFromGroup(group)]);
    }
  }
  return byMatcher;
}

async function main(): Promise<void> {
  const settingsPath = path.join(repoRoot, '.claude/settings.json');
  const parsed: unknown = JSON.parse(await fs.readFile(settingsPath, 'utf8'));
  const unrouted = findUnroutedGuardCommands(preToolUseHooks(parsed).map((hook) => hook.command));
  const matcherHooks = preToolUseHooksByMatcher(parsed);
  const matcherDefects = findPolicyMatcherDefects(
    new Map([...matcherHooks].map(([name, hooks]) => [name, hooks.map((hook) => hook.command)])),
  );
  const notBlocking = findMatchersNotBlockingOnFailure(matcherHooks);

  if (unrouted.length === 0 && matcherDefects.length === 0 && notBlocking.length === 0) {
    writeLine(
      'validate-pretooluse-guard-routing: OK ' +
        '(all PreToolUse guards route through the shim; every policy matcher carries its dispatcher and blocks when it fails)',
    );
    return;
  }

  if (matcherDefects.length > 0) {
    const defectList = matcherDefects.map((defect) => `  ${defect}`).join('\n');
    writeErrorLine(
      `validate-pretooluse-guard-routing: policy-matcher coverage defect(s) — the non-vacuity check.\n\n` +
        `${defectList}\n\n` +
        `Each of the Bash, Edit, and Write PreToolUse matchers must carry exactly one ` +
        `shim-routed hook-policy dispatcher command in .claude/settings.json.`,
    );
    process.exit(1);
  }

  if (notBlocking.length > 0) {
    writeErrorLine(
      `validate-pretooluse-guard-routing: the policy dispatcher on ${notBlocking.join(', ')} lacks ` +
        `"onFailure": "block" in .claude/settings.json. Set it, so that a guard that fails or ` +
        `times out blocks the tool call.`,
    );
    process.exit(1);
  }

  const guardList = unrouted.map((command) => `  ${command}`).join('\n');
  writeErrorLine(
    `validate-pretooluse-guard-routing: ${unrouted.length} PreToolUse guard(s) invoke a dist artefact directly.\n\n` +
      `${guardList}\n\n` +
      `Route each through the shim, e.g. ` +
      `\`node "$\{CLAUDE_PROJECT_DIR}/.claude/hooks/run-pretooluse-guard.mjs" <guard-dist-path>\`. ` +
      `The shim names the cause and the repair of a failed guard, and lets a checkout whose ` +
      `guard is not built run the build (loud + logged).`,
  );
  process.exit(1);
}

await main();
