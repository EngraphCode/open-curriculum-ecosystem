import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  decideMissingGuardArtifact,
  GUARD_REPAIR_STEPS,
} from '../src/hook-policy/guard-runner-decisions.js';

/**
 * Smoke for the PreToolUse guard shim, run from a throwaway copy with a stand-in
 * guard. Where the shim itself refuses, the case asserts that the call is blocked and
 * that the message a person reads names the cause and the repair. Where the guard is
 * not built, it asserts that the call is allowed and that the warning is on stdout.
 */

const repoRoot = resolve(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const SHIM = '.claude/hooks/run-pretooluse-guard.mjs';
const DECISIONS = 'agent-tools/src/hook-policy/guard-runner-decisions.ts';
const GUARD = 'agent-tools/dist/guard.js';

/** Copy the named files into a throwaway checkout that holds no guard. */
function makeCheckout(files: readonly string[]): string {
  const root = mkdtempSync(join(tmpdir(), 'guard-shim-smoke-'));
  for (const file of files) {
    cpSync(join(repoRoot, file), join(root, file));
  }
  writeFileSync(join(root, 'package.json'), '{"type":"module"}');
  return root;
}

/** Run a throwaway copy of the shim, and assert that it blocks and says each expected thing. */
function assertBlocks(options: {
  readonly name: string;
  readonly files: readonly string[];
  readonly args: readonly string[];
  readonly says: readonly string[];
}): void {
  const root = makeCheckout(options.files);
  try {
    mkdirSync(dirname(join(root, GUARD)), { recursive: true });
    writeFileSync(join(root, GUARD), 'process.exit(1);');

    const run = spawnSync(process.execPath, [join(root, SHIM), ...options.args], {
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PROJECT_DIR: root },
      input: '{}',
      timeout: 10_000,
    });

    assert.equal(run.status, 2, `${options.name} must block; stderr:\n${run.stderr}`);
    for (const expected of [root, ...options.says]) {
      assert.ok(
        run.stderr.includes(expected),
        `${options.name}: stderr must name ${expected}; got:\n${run.stderr}`,
      );
    }
  } finally {
    rmSync(root, { recursive: true });
  }
}

/** Assert that an unbuilt guard allows the call and warns the person and the agent on stdout. */
function assertUnbuiltGuardWarns(): void {
  const root = makeCheckout([SHIM, DECISIONS]);
  try {
    const run = spawnSync(process.execPath, [join(root, SHIM), GUARD], {
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PROJECT_DIR: root },
      input: '{}',
      timeout: 10_000,
    });

    assert.equal(run.status, 0, `an unbuilt guard must allow; stderr:\n${run.stderr}`);
    const { warning } = decideMissingGuardArtifact({ guardRelative: GUARD, checkout: root });
    // The strict match also proves that no `permissionDecision` is sent.
    assert.deepStrictEqual(JSON.parse(run.stdout), {
      systemMessage: warning,
      hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: warning },
    });
  } finally {
    rmSync(root, { recursive: true });
  }
}

/** Assert that an unbuilt guard still allows the call when nobody reads its output. */
async function assertUnbuiltGuardAllowsOnClosedPipes(): Promise<void> {
  const root = makeCheckout([SHIM, DECISIONS]);
  try {
    const child = spawn(process.execPath, [join(root, SHIM), GUARD], {
      env: { ...process.env, CLAUDE_PROJECT_DIR: root },
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 10_000,
    });
    const exited = once(child, 'exit');
    child.stdout.destroy();
    child.stderr.destroy();

    assert.deepStrictEqual(await exited, [0, null], 'an unbuilt guard must allow on closed pipes');
  } finally {
    rmSync(root, { recursive: true });
  }
}

assertBlocks({
  name: 'a guard that crashes',
  files: [SHIM, DECISIONS],
  args: [GUARD],
  says: [GUARD, 'exited with code 1', GUARD_REPAIR_STEPS],
});
assertBlocks({
  name: 'a hook command that names no guard',
  files: [SHIM, DECISIONS],
  args: [],
  says: ['names no guard', '.claude/settings.json'],
});
assertBlocks({
  name: 'decision logic that is absent',
  files: [SHIM],
  args: [GUARD],
  says: ['did not load', `restores ${DECISIONS}`, 'Node'],
});

assertUnbuiltGuardWarns();
await assertUnbuiltGuardAllowsOnClosedPipes();

process.stdout.write(
  'pretooluse-guard-shim smoke OK: each refusal blocks and names its repair; an unbuilt guard warns and allows\n',
);
