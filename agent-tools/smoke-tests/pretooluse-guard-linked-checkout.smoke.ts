import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Smoke for the built PreToolUse guard when `CLAUDE_PROJECT_DIR` names the checkout
 * through a symlink. The payload is one the policy refuses.
 */

const repoRoot = resolve(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const linkHome = mkdtempSync(join(tmpdir(), 'guard-linked-checkout-smoke-'));
const linkedRoot = join(linkHome, 'checkout');

/** Run the guard through the link under these Node options, and assert that it refuses. */
function assertRefuses(nodeOptions: string): void {
  const run = spawnSync(
    process.execPath,
    [
      join(linkedRoot, '.claude/hooks/run-pretooluse-guard.mjs'),
      'agent-tools/dist/src/hook-policy/pre-tool-use-dispatch.js',
    ],
    {
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PROJECT_DIR: linkedRoot, NODE_OPTIONS: nodeOptions },
      input: JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'git add -A' } }),
      timeout: 10_000,
    },
  );

  assert.equal(run.status, 0, `the guard must answer with exit 0; stderr:\n${run.stderr}`);
  assert.match(
    run.stdout,
    /"permissionDecision":"deny"/,
    `the guard must refuse the call; NODE_OPTIONS="${nodeOptions}"`,
  );
}

try {
  symlinkSync(repoRoot, linkedRoot, 'dir');
  assertRefuses('');
  assertRefuses('--preserve-symlinks-main');
} finally {
  rmSync(linkHome, { recursive: true });
}

process.stdout.write('pretooluse-guard-linked-checkout smoke OK: the call is refused\n');
