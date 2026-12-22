import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { GUARD_REPAIR_STEPS } from '../src/hook-policy/guard-runner-decisions.js';

/**
 * Smoke for the PreToolUse guard shim, run from a throwaway copy with a stand-in
 * guard: a guard that crashes blocks the call, and the message a person reads
 * names the guard, how it ended, the checkout and the repair.
 */

const repoRoot = resolve(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const SHIM = '.claude/hooks/run-pretooluse-guard.mjs';
const DECISIONS = 'agent-tools/src/hook-policy/guard-runner-decisions.ts';
const GUARD = 'agent-tools/dist/guard.js';

const root = mkdtempSync(join(tmpdir(), 'guard-shim-smoke-'));
try {
  for (const file of [SHIM, DECISIONS]) {
    cpSync(join(repoRoot, file), join(root, file));
  }
  writeFileSync(join(root, 'package.json'), '{"type":"module"}');
  mkdirSync(dirname(join(root, GUARD)), { recursive: true });
  writeFileSync(join(root, GUARD), 'process.exit(1);');

  const run = spawnSync(process.execPath, [join(root, SHIM), GUARD], {
    encoding: 'utf8',
    env: { ...process.env, CLAUDE_PROJECT_DIR: root },
    input: '{}',
    timeout: 10_000,
  });

  assert.equal(run.status, 2, `a crashed guard must block; stderr:\n${run.stderr}`);
  for (const expected of [GUARD, 'exited with code 1', root, GUARD_REPAIR_STEPS]) {
    assert.ok(run.stderr.includes(expected), `stderr must name ${expected}; got:\n${run.stderr}`);
  }
} finally {
  rmSync(root, { recursive: true });
}

process.stdout.write(
  'pretooluse-guard-shim smoke OK: a crashed guard blocks and names its repair\n',
);
