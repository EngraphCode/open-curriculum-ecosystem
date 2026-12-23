/**
 * A tool's own exit code reaches the caller of the root script that starts it.
 *
 * `merge-bot` answers a wrong call with 2, where 1 is a failure of the work
 * and 3 a refusal, so an agent that reads 1 for all three cannot tell which it
 * met. The root script is started as an agent starts it: pnpm, by name, from
 * the repository root. The unknown action is refused before `merge-bot` reads
 * a configuration, mints a token or calls GitHub. An unknown topic exits 2 as
 * well, so the answer must be `merge-bot`'s own: pnpm repeats the command on
 * stderr, and the action's name alone would not show who answered.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const WRONG_CALL = 2;
const UNKNOWN_ACTION = 'no-such-action';
const TIMEOUT_MS = 60_000;

const run = spawnSync('pnpm', ['agent-tools', 'merge-bot', UNKNOWN_ACTION], {
  cwd: REPO_ROOT,
  encoding: 'utf8',
  timeout: TIMEOUT_MS,
});

assert.equal(run.status, WRONG_CALL, run.error?.message ?? run.stderr);
assert.ok(
  run.stderr
    .split('\n')
    .some((line) => line.startsWith('merge-bot:') && line.includes(UNKNOWN_ACTION)),
  run.stderr,
);
process.stdout.write('root script exit code smoke: passed\n');
