import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripVTControlCharacters } from 'node:util';

import { hermeticGitEnv } from './hermetic-git-env';

/**
 * The built statusline, run as Claude Code runs it: through the project's shim,
 * with a payload on stdin, in a throwaway repository with one linked worktree.
 *
 * It shows what only the real programs can: the name is the one `agent-identity`
 * gives, git's facts reach the rows, what the person said of being away is shown, a redraw writes nothing to the index that
 * people and agents commit from, and a statusline that is not built, or throws,
 * prints nothing.
 */

const CHECKOUT = fileURLToPath(new URL('../../', import.meta.url));
const SHIM = join(CHECKOUT, '.claude/scripts/statusline-identity.mjs');
const IDENTITY = join(CHECKOUT, 'agent-tools/dist/src/bin/agent-identity.js');
const ADAPTER = 'agent-tools/dist/src/claude/statusline-identity.js';
const SESSION = 'c32a7d1d-a40b-4864-b4cd-bc4332a3e362';
const LONG_AGO = new Date('2020-01-01T00:00:00Z');
const CLI = join(CHECKOUT, 'agent-tools/dist/src/bin/agent-tools.js');
const CLAIM_ID = '4d2f8a1c-9b3e-4c5d-8e7f-0a1b2c3d4e5f';
/** No process that this check starts may take longer. */
const TIME_LIMIT_MS = 30_000;

const root = realpathSync(mkdtempSync(join(tmpdir(), 'statusline-smoke-')));
const primary = join(root, 'primary');
const lane = join(root, 'lane');
const env = { ...hermeticGitEnv(root), CLAUDE_CONFIG_DIR: join(root, 'claude') };

function git(...args: readonly string[]): void {
  execFileSync('git', [...args], { cwd: primary, env, stdio: 'pipe', timeout: TIME_LIMIT_MS });
}

function redraw(cwd: string, projectDir = CHECKOUT, more: Record<string, string> = {}) {
  return spawnSync(process.execPath, [SHIM], {
    cwd,
    env: { ...env, ...more, CLAUDE_PROJECT_DIR: projectDir },
    input: JSON.stringify({ session_id: SESSION, workspace: { current_dir: cwd } }),
    encoding: 'utf8',
    timeout: TIME_LIMIT_MS,
  });
}

/** What a redraw shows, without its colours. */
function shown(cwd: string, more: Record<string, string> = {}): string {
  const { status, stdout, stderr } = redraw(cwd, CHECKOUT, more);
  assert.equal(status, 0, stderr);
  return stripVTControlCharacters(stdout);
}

function identityOf(more: Record<string, string> = {}): string {
  const args = [IDENTITY, '--seed', SESSION, '--format', 'display'];
  return execFileSync(process.execPath, args, {
    env: { ...env, ...more },
    encoding: 'utf8',
    timeout: TIME_LIMIT_MS,
  }).trim();
}

/** The built `claims heartbeat --doing`, on a made-up claim of this session in the throwaway folder. */
function sayDoing(words: string, more: Record<string, string> = {}): void {
  // The write gate picks its schema by the file's name.
  const claims = join(root, 'active-claims.json');
  const agent = { agent_name: 'Smoke', platform: 'claude-code', model: 'none' };
  const claim = {
    claim_id: CLAIM_ID,
    agent_id: { ...agent, session_id_prefix: SESSION.slice(0, 6) },
    thread: 'smoke',
    areas: [{ kind: 'files', patterns: ['tracked.txt'] }],
    claimed_at: new Date().toISOString(),
    intent: 'A made-up claim of the smoke check.',
  };
  writeFileSync(claims, JSON.stringify({ schema_version: '1.4.0', claims: [claim] }));
  const args = ['collaboration-state', 'claims', 'heartbeat', '--active', claims];
  execFileSync(process.execPath, [CLI, ...args, '--claim-id', CLAIM_ID, '--doing', words], {
    cwd: root,
    env: { ...env, ...more, PRACTICE_AGENT_SESSION_ID_CLAUDE: SESSION },
    stdio: 'pipe',
    timeout: TIME_LIMIT_MS,
  });
}

/** A project folder whose built statusline is this program, or that has none. */
function projectWith(name: string, program: string | undefined): string {
  const project = join(root, name);
  mkdirSync(dirname(join(project, ADAPTER)), { recursive: true });
  if (program !== undefined) {
    writeFileSync(join(project, ADAPTER), program);
  }
  return project;
}

try {
  mkdirSync(primary);
  git('init', '--initial-branch=trunk');
  git('config', 'user.email', 'statusline@test.invalid');
  git('config', 'user.name', 'Statusline');
  const tracked = join(primary, 'tracked.txt');
  writeFileSync(tracked, 'seed\n');
  git('add', 'tracked.txt');
  git('commit', '-m', 'chore: seed');
  git('worktree', 'add', lane, '-b', 'side');

  const override = { PRACTICE_AGENT_IDENTITY_OVERRIDE: 'Quiet  Lantern' };
  assert.ok(shown(primary).includes(identityOf()));
  assert.equal(identityOf(override), 'Quiet Lantern');
  assert.ok(shown(primary, override).includes('Quiet Lantern'));

  // This answer comes before any reading of the computer, so it is the same on each.
  const saidAway = join(root, '.local/state/practice-presence/said-away');
  mkdirSync(dirname(saidAway), { recursive: true });
  writeFileSync(saidAway, '');
  assert.ok(shown(primary).includes('\u{1F6B6}'), 'the statusline does not say away');

  // The words that the built `claims heartbeat --doing` writes, the built statusline shows.
  // Once with HOME alone, and once with a state home that both processes are given.
  sayDoing('smoking');
  assert.match(shown(primary), /doing: smoking \(\d+m\)/u);
  const stateHome = { XDG_STATE_HOME: join(root, 'state') };
  sayDoing('smoking elsewhere', stateHome);
  assert.match(shown(primary, stateHome), /doing: smoking elsewhere \(\d+m\)/u);

  // The file is as git knows it, and only its time has moved: a `git status`
  // that is free to write would write the new time to the index.
  const index = join(primary, '.git/index');
  utimesSync(tracked, LONG_AGO, LONG_AGO);
  const before = readFileSync(index);
  const clean = shown(primary);
  assert.ok(readFileSync(index).equals(before), 'a redraw wrote to the index');

  assert.match(clean, /trunk$/mu);
  writeFileSync(join(primary, 'untracked.txt'), 'new\n');
  assert.doesNotMatch(shown(primary), /trunk$/mu);

  const inLane = shown(lane);
  assert.match(inLane, /primary: trunk/u);
  assert.match(inLane, /lane.*side/u);
  git('checkout', '--detach');
  const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
    cwd: primary,
    env,
    timeout: TIME_LIMIT_MS,
  });
  assert.ok(shown(lane).includes(`primary: ${commit.toString().trim()}`));

  const unbuilt = redraw(primary, projectWith('unbuilt', undefined));
  assert.deepEqual([unbuilt.status, unbuilt.stdout, unbuilt.stderr], [0, '', '']);
  for (const program of [
    "throw new Error('broken');",
    "process.stdin.resume().on('end', () => { throw new Error('broken'); });",
  ]) {
    const broken = redraw(primary, projectWith('broken', program));
    assert.deepEqual([broken.status, broken.stdout], [1, '']);
    assert.match(broken.stderr, /broken/u);
  }
  process.stdout.write('statusline smoke OK\n');
} finally {
  rmSync(root, { recursive: true, force: true });
}
