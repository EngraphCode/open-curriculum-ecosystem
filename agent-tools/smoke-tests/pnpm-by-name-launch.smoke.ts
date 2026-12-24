/**
 * Every agent-tools launcher that runs pnpm by name launches it on this
 * platform.
 *
 * Tooling invokes pnpm by name, with `PATH` as the trust root (§S4036 in
 * `docs/governance/sonar-disposition-policy.md`). On native Windows, pnpm is
 * commonly a `pnpm.cmd` shim (Corepack, an npm-installed pnpm), and a
 * shell-less `spawn` cannot launch one: libuv tries only `.com` and `.exe`,
 * and Node refuses `.cmd` without a shell. The unit suite injects fakes, so
 * only a real launch proves the launchers; `windows-basic` runs this smoke so
 * the Windows case is gated in CI.
 *
 * The first three proofs run `pnpm --version`, which needs no workspace state.
 * The fourth runs commitlint through `check-commit-message`, on one message it
 * must accept and one it must refuse. The control, a plain shell-less
 * `spawnSync('pnpm')`, is reported and not asserted: where it fails and the
 * launchers pass, the run shows the proofs discriminate.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { runPnpmGate } from '../src/bin/claude-agent-ops-process';
import { runFileBackedChild, textReplaySinks } from '../src/core/file-backed-child';
import { realPnpmRunner } from '../src/spawn/build-runner';

const PACKAGE_ROOT = fileURLToPath(new URL('..', import.meta.url));
const CHECK_COMMIT_MESSAGE = fileURLToPath(
  new URL('../src/commit-advisories/check-commit-message.ts', import.meta.url),
);
const VERSION_LINE = /^\d+\.\d+\.\d+/mu;

const control = spawnSync('pnpm', ['--version'], { cwd: PACKAGE_ROOT, stdio: 'ignore' });
const controlFailure = control.error?.message ?? 'status ' + String(control.status);
const controlOutcome =
  control.status === 0 ? 'launched' : 'did not launch (' + controlFailure + ')';
process.stdout.write(
  `pnpm-by-name smoke: control, a plain spawnSync('pnpm') on ${process.platform}, ${controlOutcome}\n`,
);

assert.equal(runPnpmGate('--version', PACKAGE_ROOT), true, 'claude-agent-ops runPnpmGate');

const built = realPnpmRunner(['--version'], PACKAGE_ROOT);
assert.ok(built.ok, `build-runner realPnpmRunner: ${built.ok ? '' : built.error.message}`);

let captured = '';
const child = await runFileBackedChild({
  command: 'pnpm',
  args: ['--version'],
  cwd: PACKAGE_ROOT,
  replaySinks: textReplaySinks({ write: (chunk: string) => (captured += chunk) }),
});
assert.equal(child.exitCode, 0, `file-backed child (the commit workflow's runner):\n${captured}`);
assert.match(captured, VERSION_LINE, 'file-backed child replays the pnpm version');

const accepted = checkCommitMessage('test(agent-tools): launch commitlint through pnpm by name');
assert.equal(accepted.status, 0, `check-commit-message accepts:\n${accepted.output}`);

// A program that starts and does nothing also exits 0, so commitlint must refuse one too.
// Node exits 1 on a crash of its own, so the refusal must name commitlint's rule.
const refused = checkCommitMessage('a subject with no type');
assert.equal(refused.status, 1, `check-commit-message refuses:\n${refused.output}`);
assert.match(refused.output, /type-empty/u, 'check-commit-message replays the broken rule');

process.stdout.write('pnpm-by-name smoke: 4/4 launchers launched pnpm\n');

function checkCommitMessage(message: string): { status: number | null; output: string } {
  const run = spawnSync(
    process.execPath,
    ['--import', 'tsx', CHECK_COMMIT_MESSAGE, '-m', message],
    { cwd: PACKAGE_ROOT, encoding: 'utf8' },
  );
  return { status: run.status, output: `stdout:\n${run.stdout}\nstderr:\n${run.stderr}` };
}
