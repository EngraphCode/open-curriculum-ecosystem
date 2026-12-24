import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Smoke for two programs that ask `isEntryModule` whether to run: one from source
 * under tsx, one from the build. Each gives the same answer from the checkout and
 * where the checkout is reached through a link.
 */

const repoRoot = resolve(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const linkHome = mkdtempSync(join(tmpdir(), 'entry-module-linked-checkout-smoke-'));
const linkedRoot = join(linkHome, 'checkout');
const refsFile = join(linkHome, 'refs');

/** Run Node with these arguments, assert that it succeeds, and return its stdout. */
function answerOf(args: readonly string[]): string {
  const run = spawnSync(process.execPath, args, { cwd: repoRoot, encoding: 'utf8' });
  assert.equal(run.status, 0, `${args.join(' ')} must succeed; stderr:\n${run.stderr}`);
  return run.stdout;
}

try {
  symlinkSync(repoRoot, linkedRoot, 'dir');
  writeFileSync(refsFile, '');
  for (const root of [repoRoot, linkedRoot]) {
    const pushShape = join(root, 'agent-tools/src/push-shape/push-shape.ts');
    assert.equal(
      answerOf(['--import', 'tsx', pushShape, '--refs-file', refsFile]),
      'run-gates\n',
      `push-shape must give its verdict: ${root}`,
    );
    assert.match(
      answerOf([join(root, 'agent-tools/dist/src/encoding/check-encoding.js'), '--help']),
      /check-encoding/u,
      `check-encoding must print its help: ${root}`,
    );
  }
} finally {
  rmSync(linkHome, { recursive: true });
}

process.stdout.write('entry-module-linked-checkout smoke OK: both programs run\n');
