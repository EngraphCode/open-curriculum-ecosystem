import { execFileSync, spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { hermeticGitEnv } from './hermetic-git-env';

/**
 * Cold-start smoke for the built PreToolUse dispatcher artefact.
 *
 * All three policy matchers in `.claude/settings.json` share this one dist
 * artefact, so a cold-start breakage under plain `node` fails every guarded
 * tool call at once. The smoke proves the built artefact starts, reads a
 * benign Bash payload from stdin, and passes it: exit 0 and stdout empty. It must
 * also have written its pass sign on stderr; the renderer's test holds the words.
 *
 * It then asks about an edit and a deletion of this checkout's own `AGENTS.md`, over
 * the real disk and the real policy, and about an in-place edit of what a search from the
 * top finds: refused to a subagent, passed for a main session that has an agent type. A
 * subagent's move of a free file, and its edit of what a search in `docs/` finds, pass. The guard only
 * answers, so no file is touched.
 *
 * Last, it asks about `gh` writes in a checkout made for it, whose own list closes a made-up
 * repository: refused there, passed anywhere else, and passed with a note once the list is malformed.
 *
 * And it asks about a commit and a push in a repository made with real git, whose hooks are not
 * installed: both refused; the commit passed with a note once a file of the install is staged, or
 * is staged under another name; and both passed once the hooks are there.
 */

const smokeDir = fileURLToPath(new URL('.', import.meta.url));
const repoRoot = resolve(smokeDir, '..', '..');
const artefactPath = resolve(repoRoot, 'agent-tools/dist/src/hook-policy/pre-tool-use-dispatch.js');

const BENIGN = JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'echo smoke' } });
const PROTECTED_EDIT = {
  cwd: repoRoot,
  tool_name: 'Edit',
  tool_input: { file_path: resolve(repoRoot, 'AGENTS.md'), old_string: 'a', new_string: 'b' },
  agent_type: 'smoke',
};
const command = (text: string) => ({
  cwd: repoRoot,
  tool_name: 'Bash',
  tool_input: { command: text },
  agent_type: 'smoke',
});
const PROTECTED_DELETION = command('git rm AGENTS.md');
const FOUND_EDIT = command("git grep -l old | xargs sed -i '' 's/old/new/'");
const FREE_FOUND_EDIT = command("git grep -l old -- docs | xargs sed -i '' 's/old/new/'");
const FREE_MOVE = command('git mv docs/a.md docs/b.md');

/** The variables that a git hook sets for its children, left out of the guard's environment. */
const NO_GIT_PLACE = {
  GIT_DIR: undefined,
  GIT_WORK_TREE: undefined,
  GIT_INDEX_FILE: undefined,
  GIT_PREFIX: undefined,
};

/** Ask the built guard of a checkout about one payload; it must end cleanly in time. */
function ask(
  payload: string,
  root = repoRoot,
): Promise<{ readonly stdout: string; readonly stderr: string }> {
  return new Promise((answer) => {
    const child = spawn(process.execPath, [artefactPath], {
      cwd: root,
      // The policy judged is that checkout's, whatever session runs the smoke.
      // Its git is told of no repository but the one it is asked about, and husky is not switched off.
      env: { ...process.env, ...NO_GIT_PLACE, HUSKY: '', CLAUDE_PROJECT_DIR: root },
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';

    const timeout = setTimeout(() => {
      child.kill('SIGTERM');
      fail('pre-tool-use-dispatch smoke timed out before the built artefact finished');
    }, 10_000);

    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => {
      stdout += chunk;
    });

    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (chunk: string) => {
      stderr += chunk;
    });

    child.on('error', (error) => {
      clearTimeout(timeout);
      fail(`pre-tool-use-dispatch smoke could not start the built artefact: ${error.message}`);
    });

    child.on('close', (code) => {
      clearTimeout(timeout);
      if (code !== 0) {
        fail(`pre-tool-use-dispatch smoke exited ${code ?? 'without a code'}\n${stderr}`);
      }
      answer({ stdout, stderr });
    });

    child.stdin.write(`${payload}\n`);
    child.stdin.end();
  });
}

/** Ask about a payload that the guard must pass: empty stdout, and its sign on stderr. */
async function expectPass(name: string, payload: string, root = repoRoot): Promise<void> {
  const { stdout, stderr } = await ask(payload, root);
  if (stdout !== '') {
    fail(`pre-tool-use-dispatch smoke expected empty stdout for ${name}, got:\n${stdout}`);
  }
  if (stderr === '') {
    fail(`pre-tool-use-dispatch smoke expected the pass sign on stderr for ${name}, got none`);
  }
}

await expectPass('the benign payload', BENIGN);
await expectPass("a main session's edit of a protected file", JSON.stringify(PROTECTED_EDIT));
await expectPass(
  "a main session's deletion of a protected file",
  JSON.stringify(PROTECTED_DELETION),
);
await expectPass("a main session's edit of what a search finds", JSON.stringify(FOUND_EDIT));
await expectPass(
  "a subagent's edit of what a search in a free folder finds",
  JSON.stringify({ ...FREE_FOUND_EDIT, agent_id: 'smoke' }),
);
await expectPass(
  "a subagent's move of a free file",
  JSON.stringify({ ...FREE_MOVE, agent_id: 'smoke' }),
);
for (const [act, payload] of [
  ['edit', PROTECTED_EDIT],
  ['deletion', PROTECTED_DELETION],
  ['search and edit', FOUND_EDIT],
  ['overwriting', command('ls > AGENTS.md')],
] as const) {
  const refusal = await ask(JSON.stringify({ ...payload, agent_id: 'smoke' }));
  if (!refusal.stdout.includes('"permissionDecision":"deny"')) {
    fail(
      `pre-tool-use-dispatch smoke expected a refusal of a subagent's ${act} of a protected file, got:\n${refusal.stdout}`,
    );
  }
}

const made = mkdtempSync(join(tmpdir(), 'pre-tool-use-dispatch-smoke-'));
process.on('exit', () => {
  rmSync(made, { recursive: true, force: true });
});
const list = join(made, '.github/closed-repositories.json');
mkdirSync(join(made, '.git'));
mkdirSync(join(made, '.github'));
mkdirSync(join(made, '.agent/hooks'), { recursive: true });
writeFileSync(join(made, 'pnpm-workspace.yaml'), '');
cpSync(resolve(repoRoot, '.agent/hooks/policy.json'), join(made, '.agent/hooks/policy.json'));
writeFileSync(list, '{ "repositories": ["up/stream"] }');

const inMade = (text: string): string => JSON.stringify({ ...command(text), cwd: made });
const CLOSED_WRITES = [
  'GH_TOKEN="$token" gh pr comment 1 --repo up/stream --body x',
  'GH_TOKEN="$token" gh api repos/up/stream/issues -f title=x',
  'pnpm agent-tools merge-bot gh --repo up/stream -- pr ready 1',
] as const;
for (const text of CLOSED_WRITES) {
  const { stdout } = await ask(inMade(text), made);
  if (!stdout.includes('closed-repository-write')) {
    fail(`pre-tool-use-dispatch smoke expected a refusal of ${text}, got:\n${stdout}`);
  }
}
for (const text of [
  'gh pr view 1 --repo up/stream',
  'GH_TOKEN="$token" gh pr comment 1 --repo own/fork --body up/stream',
]) {
  await expectPass(text, inMade(text), made);
}
writeFileSync(list, 'not JSON');
const unread = await ask(inMade(CLOSED_WRITES[0]), made);
if (!unread.stdout.includes('could not be read') || unread.stdout.includes('permissionDecision')) {
  fail(`pre-tool-use-dispatch smoke expected a pass with a note, got:\n${unread.stdout}`);
}

const unhooked = join(made, 'unhooked');
const git = (...args: readonly string[]): void => {
  execFileSync('git', ['-C', unhooked, ...args], { env: hermeticGitEnv(made), stdio: 'ignore' });
};
const inUnhooked = (text: string): string =>
  JSON.stringify({ ...command(`git -C unhooked ${text}`), cwd: made });
mkdirSync(join(unhooked, '.husky/_'), { recursive: true });
git('init');
git('config', 'core.hooksPath', '.husky/_');
for (const hook of ['pre-commit', 'pre-push']) {
  writeFileSync(join(unhooked, '.husky', hook), '');
}
for (const text of ['commit -m x', 'push']) {
  const { stdout } = await ask(inUnhooked(text));
  if (!stdout.includes('hooks-cannot-run') || !stdout.includes('unhooked')) {
    fail(`pre-tool-use-dispatch smoke expected a refusal of an unhooked ${text}, got:\n${stdout}`);
  }
}
/** Ask about a commit of what is staged, a mend of the install: a pass with a note. */
async function expectMend(name: string): Promise<void> {
  const { stdout } = await ask(inUnhooked('commit -m x'));
  if (!stdout.includes('not installed') || stdout.includes('permissionDecision')) {
    fail(`pre-tool-use-dispatch smoke expected ${name} to pass with a note, got:\n${stdout}`);
  }
}
mkdirSync(join(unhooked, 'é'));
writeFileSync(join(unhooked, 'é/package.json'), '{ "name": "made" }\n');
git('add', 'é/package.json');
await expectMend('a staged package.json');
git('-c', 'user.name=smoke', '-c', 'user.email=smoke@example.com', 'commit', '-m', 'made');
git('mv', 'é/package.json', 'é/moved.json');
await expectMend('a package.json staged under another name');
for (const hook of ['pre-commit', 'pre-push']) {
  writeFileSync(join(unhooked, '.husky/_', hook), '');
}
await expectPass('a commit with its hooks installed', inUnhooked('commit -m x'));
await expectPass('a push with its hooks installed', inUnhooked('push'));
process.stdout.write('pre-tool-use-dispatch smoke OK: thirteen passes and nine refusals, exit 0\n');

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}
