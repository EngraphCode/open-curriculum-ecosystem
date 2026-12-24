import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Smoke for the secret scan's command, run from source under tsx as its package
 * script runs it: from the checkout, and also where a checkout is reached through
 * a link. The refs file it is given does not exist, so a run that reads its
 * arguments says so and fails, on a host with gitleaks or without.
 */

const REPO_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const ENTRY = 'agent-tools/src/secret-scan/secret-scan-cli.ts';

const home = mkdtempSync(join(tmpdir(), 'secret-scan-cli-smoke-'));
const linkedRoot = join(home, 'checkout');
const absentRefs = join(home, 'absent-refs');

/** Run the command of the checkout at `root`, and assert that it reads its arguments. */
function assertRuns(root: string): void {
  const run = spawnSync(
    process.execPath,
    ['--import', 'tsx', join(root, ENTRY), '--remote', 'origin', '--refs-file', absentRefs],
    { cwd: REPO_ROOT, encoding: 'utf8' },
  );

  assert.notEqual(run.status, 0, `the command must refuse a refs file that is not there: ${root}`);
  assert.ok(run.stderr.includes(absentRefs), `the refusal must name the file; got:\n${run.stderr}`);
}

try {
  symlinkSync(REPO_ROOT, linkedRoot, 'dir');
  assertRuns(REPO_ROOT);
  assertRuns(linkedRoot);
} finally {
  rmSync(home, { recursive: true });
}

process.stdout.write('secret-scan CLI smoke OK\n');
