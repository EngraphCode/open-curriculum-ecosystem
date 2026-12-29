import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { deriveIdentity } from '../src/core/agent-identity/index.js';

/**
 * The built session-title hook, run as Claude Code runs it: through the
 * project's starter file, with a prompt on stdin.
 *
 * It shows what only the real programs can: a prompt gets its title; a hook that
 * cannot do its work exits 0 and prints nothing, whether its input is unusable,
 * it is not built or does not load, or its starter cannot load its line format;
 * and the message that was sent reaches neither stdout nor stderr.
 *
 * The hook's home and temporary folders are inside the smoke's own folder, and
 * every file under that folder is compared before and after each run: a title
 * changes no file, and a failure changes the project's error log alone, to one
 * fixed line. A file written anywhere outside that folder is not seen.
 */

const CHECKOUT = fileURLToPath(new URL('../../', import.meta.url));
const SHIM = join(CHECKOUT, '.claude/hooks/session-prompt.mjs');
const ADAPTER = 'agent-tools/dist/src/bin/claude-session-title-hook.js';
/** Short enough for the JSON parser to quote it whole in its error. */
const MESSAGE = 'made-up-7f3a9c';
const SESSION_ID = 'c32a7d1d-a40b-4864-b4cd-bc4332a3e362';
const LOG = '.claude/logs/hook-errors.log';

/** Mechanics, not an assertion: a hung hook fails the run and does not hang it. */
const RUN_TIMEOUT_MS = 10_000;
const PAYLOAD = JSON.stringify({
  session_id: SESSION_ID,
  hook_event_name: 'UserPromptSubmit',
  agent_type: 'coordinator',
  prompt: MESSAGE,
});

const root = realpathSync(mkdtempSync(join(tmpdir(), 'session-title-smoke-')));

const HOME = join(root, 'home');
const TMPDIR = join(root, 'tmp');
mkdirSync(HOME);
mkdirSync(TMPDIR);

/**
 * Variables of the session that runs the smoke that the hook is not given: those
 * that would give it that session's seed, and that session's env file.
 */
const UNSET = {
  CLAUDE_ENV_FILE: undefined,
  PRACTICE_AGENT_SESSION_ID_CLAUDE: undefined,
  PRACTICE_AGENT_IDENTITY_OVERRIDE: undefined,
  CLAUDE_CODE_REMOTE_SESSION_ID: undefined,
};

function prompt(projectDir: string, input = PAYLOAD, shim = SHIM) {
  const result = spawnSync(process.execPath, [shim], {
    cwd: root,
    env: { ...process.env, ...UNSET, HOME, TMPDIR, CLAUDE_PROJECT_DIR: projectDir },
    input,
    encoding: 'utf8',
    timeout: RUN_TIMEOUT_MS,
  });
  assert.equal(result.status, 0, 'the hook did not exit 0');
  assert.equal(result.stderr, '', 'the hook wrote to stderr');
  assert.ok(!result.stdout.includes(MESSAGE), 'the message was printed');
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

/** A project folder whose `agent-tools` is this checkout's, so the built hook is the real one. */
function projectWithRealHook(name: string): string {
  const project = join(root, name);
  mkdirSync(project);
  symlinkSync(join(CHECKOUT, 'agent-tools'), join(project, 'agent-tools'));
  return project;
}

/** Every file under a folder, with its text. A link is not followed, and is not a file. */
function filesUnder(folder: string): [string, string][] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry): [string, string][] => {
    const path = join(folder, entry.name);
    if (entry.isSymbolicLink()) {
      return [];
    }
    return entry.isDirectory()
      ? filesUnder(path)
      : [[relative(root, path), readFileSync(path, 'utf8')]];
  });
}

/** The whole log of one failure: its time, then fixed words and nothing else. */
function oneLine(failure: string): RegExp {
  return new RegExp(
    String.raw`^\[\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z\] session-title: ${failure}\n$`,
    'u',
  );
}

/**
 * Send one prompt and prove what it left: no file removed, and none added or
 * changed but, for a failure, the project's error log with its one line.
 *
 * @returns What the hook printed.
 */
function printedBy(
  project: string,
  failure: string | undefined,
  input = PAYLOAD,
  shim = SHIM,
): string {
  const before = new Map(filesUnder(root));
  const { stdout } = prompt(project, input, shim);
  const after = new Map(filesUnder(root));
  const log = relative(root, join(project, LOG));
  assert.deepEqual(
    [...before.keys()].filter((path) => !after.has(path)),
    [],
    'the hook removed a file',
  );
  assert.deepEqual(
    [...after].filter(([path, text]) => before.get(path) !== text).map(([path]) => path),
    failure === undefined ? [] : [log],
  );
  if (failure !== undefined) {
    assert.match(after.get(log) ?? '', oneLine(failure));
  }
  return stdout;
}

try {
  const { displayName } = deriveIdentity(SESSION_ID);
  const hookSpecificOutput = {
    hookEventName: 'UserPromptSubmit',
    sessionTitle: `${displayName} (c32a7d) - Coordinator`,
  };
  assert.equal(
    printedBy(projectWithRealHook('good'), undefined),
    `${JSON.stringify({ hookSpecificOutput })}\n`,
  );

  const unusable = projectWithRealHook('unusable');
  assert.equal(printedBy(unusable, 'input not usable', MESSAGE), '');

  assert.equal(printedBy(projectWith('unbuilt', undefined), 'adapter not built'), '');

  const broken = projectWith('broken', `throw new TypeError('${MESSAGE}');`);
  assert.equal(printedBy(broken, 'adapter not loaded'), '');

  const alone = projectWith('alone', undefined);
  const loneShim = join(alone, '.claude/hooks/session-prompt.mjs');
  mkdirSync(dirname(loneShim), { recursive: true });
  writeFileSync(loneShim, readFileSync(SHIM, 'utf8'));
  assert.equal(printedBy(alone, 'line format not loaded', PAYLOAD, loneShim), '');

  process.stdout.write('session title smoke OK\n');
} finally {
  rmSync(root, { recursive: true, force: true });
}
