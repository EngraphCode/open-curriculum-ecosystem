import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { GUARD_REPAIR_STEPS } from '../src/hook-policy/guard-runner-decisions.js';

/**
 * Smoke for the PreToolUse guard shim, run from a throwaway copy with a stand-in
 * guard. In each case the shim itself refuses, so the case asserts that the call
 * is blocked and that the message a person reads names the cause and the repair.
 */

const repoRoot = resolve(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const SHIM = '.claude/hooks/run-pretooluse-guard.mjs';
const DECISIONS = 'agent-tools/src/hook-policy/guard-runner-decisions.ts';
const GUARD = 'agent-tools/dist/guard.js';

/** Run a throwaway copy of the shim, and assert that it blocks and says each expected thing. */
function assertBlocks(options: {
  readonly name: string;
  readonly files: readonly string[];
  readonly args: readonly string[];
  readonly says: readonly string[];
}): void {
  const root = mkdtempSync(join(tmpdir(), 'guard-shim-smoke-'));
  try {
    for (const file of options.files) {
      cpSync(join(repoRoot, file), join(root, file));
    }
    writeFileSync(join(root, 'package.json'), '{"type":"module"}');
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

process.stdout.write('pretooluse-guard-shim smoke OK: each refusal blocks and names its repair\n');
