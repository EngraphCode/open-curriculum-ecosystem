import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { hermeticGitEnv } from './hermetic-git-env';
import { shellSafePath } from './trusted-shell-directories';

/**
 * The committer guard, `.husky/refuse-person-as-agent-committer.sh`, through
 * real `git commit` and `git am` runs, with the guard as the
 * `prepare-commit-msg` and `applypatch-msg` hooks.
 *
 * In a clone whose primary checkout names a bot, a commit made in an agent's
 * shell is refused unless its committer is a bot. A person's own commit is
 * never refused, and neither is an agent's in a clone that names no bot.
 *
 * Real IO makes this a smoke; `test:e2e` gates it.
 */

const GUARD = shellSafePath(
  fileURLToPath(new URL('../../.husky/refuse-person-as-agent-committer.sh', import.meta.url)),
);
const CLAUDE = { CLAUDECODE: '1', CLAUDE_CODE_CHILD_SESSION: '1' };
/** An editor's own terminal, where a person types: Claude Code's extension sets this one there. */
const EDITOR_TERMINAL = { CLAUDECODE: '1' };
const CODEX = { CODEX_THREAD_ID: 'a-thread' };
const BOT = { GIT_COMMITTER_NAME: 'a-bot[bot]', GIT_COMMITTER_EMAIL: 'bot@example.invalid' };

const root = mkdtempSync(join(tmpdir(), 'agent-committer-guard-'));
const env = hermeticGitEnv(root);

/** A clone configured with a person's name, the guard as its hook, and a linked worktree. */
function makeClone(name: string, namesABot: boolean): { primary: string; linked: string } {
  const primary = join(root, name);
  const linked = join(root, `${name}-linked`);
  const git = (...args: string[]): void => {
    execFileSync('git', args, { cwd: primary, env, stdio: 'ignore' });
  };
  mkdirSync(join(primary, '.github'), { recursive: true });
  git('init', '-q', '-b', 'topic');
  git('config', 'user.name', 'A Person');
  git('config', 'user.email', 'person@example.invalid');
  git('commit', '-q', '--allow-empty', '-m', 'seed');
  git('worktree', 'add', '-q', '-b', 'linked', linked);
  if (namesABot) {
    writeFileSync(join(primary, '.github', 'merge-bot.json'), '{ "appSlug": "a-bot" }\n');
  }
  mkdirSync(join(primary, '.git', 'hooks'), { recursive: true });
  for (const name of ['prepare-commit-msg', 'applypatch-msg']) {
    const hook = join(primary, '.git', 'hooks', name);
    writeFileSync(hook, `#!/bin/sh\n. ${JSON.stringify(GUARD)}\n`);
    chmodSync(hook, 0o755);
  }
  return { primary, linked };
}

interface Outcome {
  readonly made: boolean;
  readonly out: string;
}

/** Whether git made the commit, and what was printed. */
function runGit(args: string[], cwd: string, extra: Record<string, string>, input = ''): Outcome {
  const run = spawnSync('git', args, { cwd, env: { ...env, ...extra }, encoding: 'utf8', input });
  return { made: run.status === 0, out: `${run.stdout}${run.stderr}` };
}

function commit(cwd: string, extra: Record<string, string>): Outcome {
  return runGit(['commit', '-q', '--allow-empty', '-m', 'work'], cwd, extra);
}

const PATCH = [
  'From: Someone Else <else@example.invalid>',
  'Date: Tue, 22 Dec 2026 00:00:00 +0000',
  'Subject: [PATCH] a file',
  '',
  '---',
  'diff --git a/file.txt b/file.txt',
  'new file mode 100644',
  '--- /dev/null',
  '+++ b/file.txt',
  '@@ -0,0 +1 @@',
  '+text',
  '',
].join('\n');

/** Applies a patch as a commit, and leaves nothing under way where it was refused. */
function applyPatch(cwd: string, extra: Record<string, string>): Outcome {
  const outcome = runGit(['am', '-q'], cwd, extra, PATCH);
  if (!outcome.made) {
    runGit(['am', '--abort'], cwd, {});
  }
  return outcome;
}

try {
  const { primary, linked } = makeClone('with-bot', true);
  for (const cwd of [primary, linked]) {
    for (const agent of [CLAUDE, CODEX]) {
      const refused = commit(cwd, agent);
      assert.equal(refused.made, false, "an agent's commit in a person's name was made");
      assert.match(refused.out, /GIT_COMMITTER_NAME/, 'the refusal did not say what to set');
      assert.equal(commit(cwd, { ...agent, ...BOT }).made, true, "a bot's commit was refused");
    }
    assert.equal(commit(cwd, {}).made, true, "a person's own commit was refused");
    assert.equal(
      commit(cwd, EDITOR_TERMINAL).made,
      true,
      "a person's commit in an editor's terminal was refused",
    );
    const patch = applyPatch(cwd, CLAUDE);
    assert.equal(patch.made, false, "an agent's git am in a person's name was made");
    assert.match(patch.out, /GIT_COMMITTER_NAME/, 'the patch was refused for another reason');
    const applied = applyPatch(cwd, { ...CLAUDE, ...BOT });
    assert.equal(applied.made, true, applied.out);
  }
  const { primary: withoutBot } = makeClone('without-bot', false);
  assert.equal(commit(withoutBot, CLAUDE).made, true, 'a clone that names no bot was guarded');
} finally {
  rmSync(root, { recursive: true, force: true });
}
process.stdout.write(
  "agent committer guard smoke: OK (an agent's commit in a person's name is refused; a bot's, a person's own, in an editor's terminal too, and any in a clone that names no bot are made)\n",
);
