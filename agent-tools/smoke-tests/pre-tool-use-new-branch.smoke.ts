import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { ask, fail, repoRoot } from './built-guard';
import { hermeticGitEnv } from './hermetic-git-env';

/**
 * Smoke for the built PreToolUse guard and a command that makes a new branch, over a clone and its
 * origin made with real git on this disk. The clone has no settings of the goal check, so its limit
 * is one: with one unpushed branch the command passes, and with two it is refused, by their names,
 * while a worktree for one of the two passes. Then the origin is one that never answers: the command
 * passes with a note, within the time that the guard has. The guard only answers, so none is run.
 */

const made = mkdtempSync(join(tmpdir(), 'pre-tool-use-new-branch-smoke-'));
process.on('exit', () => {
  rmSync(made, { recursive: true, force: true });
});
const clone = join(made, 'clone');
const git = (...args: readonly string[]): void => {
  const identity = ['-c', 'user.name=smoke', '-c', 'user.email=smoke@example.invalid'];
  execFileSync('git', ['-C', clone, ...identity, ...args], {
    env: hermeticGitEnv(made),
    stdio: 'ignore',
  });
};
const askAbout = (command: string) =>
  ask(JSON.stringify({ cwd: clone, tool_name: 'Bash', tool_input: { command } }), clone);

/** Make a branch with a commit of its own. */
function makeUnpushed(name: string): void {
  git('switch', '-c', name, 'main');
  git('commit', '--allow-empty', '-m', name);
}

const NEW_BRANCH = 'git worktree add ../lane -b topic';

/** Ask about a command that the guard must pass with nothing to say. */
async function expectPass(name: string, command: string): Promise<void> {
  const { stdout } = await askAbout(command);
  if (stdout !== '') {
    fail(`pre-tool-use-new-branch smoke expected a pass of ${name}, got:\n${stdout}`);
  }
}

mkdirSync(join(clone, '.agent/hooks'), { recursive: true });
writeFileSync(join(clone, 'pnpm-workspace.yaml'), '');
cpSync(resolve(repoRoot, '.agent/hooks/policy.json'), join(clone, '.agent/hooks/policy.json'));
git('init', '--initial-branch=main');
git('commit', '--allow-empty', '-m', 'first');
git('clone', '--bare', '.', '../origin.git');
git('remote', 'add', 'origin', join(made, 'origin.git'));

makeUnpushed('one');
await expectPass('a new branch at the limit', NEW_BRANCH);

makeUnpushed('two');
const refusal = await askAbout(NEW_BRANCH);
if (
  !refusal.stdout.includes('"permissionDecision":"deny"') ||
  !refusal.stdout.includes('one, two')
) {
  fail(`pre-tool-use-new-branch smoke expected a refusal with names, got:\n${refusal.stdout}`);
}
await expectPass('a worktree for a branch that is there', 'git worktree add ../lane one');

git('remote', 'set-url', 'origin', 'ssh://nobody.invalid/never');
git('config', 'core.sshCommand', 'sleep 60 #');
const { stdout } = await askAbout(NEW_BRANCH);
if (!stdout.includes('ran out of time') || stdout.includes('permissionDecision')) {
  fail(`pre-tool-use-new-branch smoke expected a pass with a note, got:\n${stdout}`);
}
process.stdout.write('pre-tool-use-new-branch smoke OK: three passes and one refusal\n');
