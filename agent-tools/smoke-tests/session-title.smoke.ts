import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * The built session-title hook, run as Claude Code runs it: through the
 * project's starter file, with a prompt on stdin.
 *
 * It shows what only the real programs can: a prompt gets its title, a hook that
 * is not built, or does not load, exits 0 and prints nothing, and the message
 * that was sent reaches neither stdout, stderr nor the error log.
 */

const CHECKOUT = fileURLToPath(new URL('../../', import.meta.url));
const SHIM = join(CHECKOUT, '.claude/hooks/session-prompt.mjs');
const ADAPTER = 'agent-tools/dist/src/bin/claude-session-title-hook.js';
const MESSAGE = 'made-up-secret-7f3a9c';
const PAYLOAD = JSON.stringify({
  session_id: 'c32a7d1d-a40b-4864-b4cd-bc4332a3e362',
  hook_event_name: 'UserPromptSubmit',
  agent_type: 'coordinator',
  prompt: MESSAGE,
});

const root = realpathSync(mkdtempSync(join(tmpdir(), 'session-title-smoke-')));

/** Variables that would give the hook the seed of the session that runs the smoke. */
const NO_SEED = {
  PRACTICE_AGENT_SESSION_ID_CLAUDE: undefined,
  PRACTICE_AGENT_IDENTITY_OVERRIDE: undefined,
  CLAUDE_CODE_REMOTE_SESSION_ID: undefined,
};

function prompt(projectDir: string, input = PAYLOAD) {
  const result = spawnSync(process.execPath, [SHIM], {
    cwd: root,
    env: { ...process.env, ...NO_SEED, CLAUDE_PROJECT_DIR: projectDir },
    input,
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, 'the hook did not exit 0');
  assert.ok(!`${result.stdout}${result.stderr}`.includes(MESSAGE), 'the message was printed');
  return result;
}

/** A project folder whose built hook is this program, or that has none. */
function projectWith(name: string, program: string | undefined): string {
  const project = join(root, name);
  mkdirSync(dirname(join(project, ADAPTER)), { recursive: true });
  writeFileSync(join(project, 'package.json'), '{"type":"module"}');
  if (program !== undefined) {
    writeFileSync(join(project, ADAPTER), program);
  }
  return project;
}

function logOf(project: string): string {
  const log = join(project, '.claude/logs/hook-errors.log');
  return existsSync(log) ? readFileSync(log, 'utf8') : '';
}

try {
  assert.match(prompt(CHECKOUT).stdout, /"sessionTitle":"[^"]+ \(c32a7d\) - Coordinator"/u);

  const unbuilt = projectWith('unbuilt', undefined);
  assert.equal(prompt(unbuilt).stdout, '');
  assert.match(logOf(unbuilt), /session-title: adapter not built\n$/u);

  const broken = projectWith('broken', `throw new TypeError('${MESSAGE}');`);
  assert.equal(prompt(broken).stdout, '');
  assert.match(logOf(broken), /session-title: adapter not loaded \(TypeError\)\n$/u);
  assert.ok(!logOf(broken).includes(MESSAGE), 'the message was logged');

  process.stdout.write('session title smoke OK\n');
} finally {
  rmSync(root, { recursive: true, force: true });
}
