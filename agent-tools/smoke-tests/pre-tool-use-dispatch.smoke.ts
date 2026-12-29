import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { ask, fail, repoRoot } from './built-guard';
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
 * It asks a main session's write of "parked" into a plan of this checkout, which the list in the
 * real policy refuses, so that a list which lost those words is seen here. The name "Sparking",
 * which only holds such a word, passes.
 *
 * Last, it asks about `gh` writes in a checkout made for it, whose own list closes a made-up
 * repository: refused there, passed anywhere else, and passed with a note once the list is malformed.
 *
 * And it asks about a commit and a push in a repository made with real git, whose hooks are not
 * installed: both refused, the commit behind `lockf` too, and the commit of a staged `package.json`; and all passed once
 * the hooks are there.
 *
 * With a kind in the made checkout's policy that the build does not know, a pass carries one note, once
 * for each session, and each time where no session is named;
 * where the marker is a link, or cannot be written, commands pass and are refused as before.
 */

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
const planWrite = (content: string): string =>
  JSON.stringify({
    cwd: repoRoot,
    tool_name: 'Write',
    tool_input: { file_path: resolve(repoRoot, '.agent/plans/smoke.plan.md'), content },
    agent_type: 'smoke',
  });
await expectPass('a name that holds a listed word', planWrite('Sparking Magma joins the lane.\n'));
const deferral = await ask(planWrite('This item is parked.\n'));
if (
  !deferral.stdout.includes('"permissionDecision":"deny"') ||
  !deferral.stdout.includes('indefinite-deferral')
) {
  fail(
    `pre-tool-use-dispatch smoke expected a refusal of "parked" in a plan, got:\n${deferral.stdout}`,
  );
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
const inUnhooked = (text: string, before = ''): string =>
  JSON.stringify({ ...command(`${before}git -C unhooked ${text}`), cwd: made });
const LOCKED_COMMIT = inUnhooked('commit -m x', 'lockf -k a.lock ');
mkdirSync(join(unhooked, '.husky/_'), { recursive: true });
git('init');
git('config', 'core.hooksPath', '.husky/_');
for (const hook of ['pre-commit', 'pre-push']) {
  writeFileSync(join(unhooked, '.husky', hook), '');
}
for (const text of [inUnhooked('commit -m x'), LOCKED_COMMIT, inUnhooked('push')]) {
  const { stdout } = await ask(text);
  if (!stdout.includes('hooks-cannot-run') || !stdout.includes('unhooked')) {
    fail(`pre-tool-use-dispatch smoke expected an unhooked refusal of ${text}, got:\n${stdout}`);
  }
}
writeFileSync(join(unhooked, 'package.json'), '{ "name": "made" }\n');
git('add', 'package.json');
const mend = await ask(inUnhooked('commit -m x'));
if (!mend.stdout.includes('hooks-cannot-run')) {
  fail(`pre-tool-use-dispatch smoke expected a refusal of a staged mend, got:\n${mend.stdout}`);
}
for (const hook of ['pre-commit', 'pre-push']) {
  writeFileSync(join(unhooked, '.husky/_', hook), '');
}
await expectPass('a commit with its hooks installed', inUnhooked('commit -m x'));
await expectPass('a commit behind lockf with its hooks installed', LOCKED_COMMIT);
await expectPass('a push with its hooks installed', inUnhooked('push'));

const policyPath = join(made, '.agent/hooks/policy.json');
const NEWER = '"blocked_patterns": [\n{ "pattern": "<newer>", "match": "newer-kind" },';
writeFileSync(
  policyPath,
  readFileSync(policyPath, 'utf8').replace('"blocked_patterns": [', () => NEWER),
);
const build = (session?: string): string =>
  JSON.stringify({ ...command('pnpm agent-tools:build'), cwd: made, session_id: session });

/** Ask about the build that ends the state: a pass with the note on the newer kind. */
async function expectToldOfNewerKind(session?: string): Promise<void> {
  const { stdout } = await ask(build(session), made);
  if (!stdout.includes('newer-kind') || stdout.includes('permissionDecision')) {
    fail(`pre-tool-use-dispatch smoke expected a pass that names the kind, got:\n${stdout}`);
  }
}
await expectToldOfNewerKind('one');
await expectToldOfNewerKind('two');
await expectToldOfNewerKind();
for (const session of ['one', 'two']) {
  await expectPass(`the build, once session ${session} is told`, build(session), made);
}
const marker = join(made, '.claude/logs/guard-unjudged-kinds.json');
const linked = join(made, 'linked.json');
renameSync(marker, linked);
symlinkSync(linked, marker);
const before = readFileSync(linked, 'utf8');
await expectToldOfNewerKind('one');
await expectToldOfNewerKind('three');
if (readFileSync(linked, 'utf8') !== before) {
  fail('pre-tool-use-dispatch smoke expected what the marker links to unchanged');
}
rmSync(join(made, '.claude'), { recursive: true });
writeFileSync(join(made, '.claude'), 'no folder');
await expectToldOfNewerKind('one');
const judged = await ask(inMade('git stash drop'), made);
if (!judged.stdout.includes('"permissionDecision":"deny"')) {
  fail(`pre-tool-use-dispatch smoke expected the other entries to refuse, got:\n${judged.stdout}`);
}
process.stdout.write(
  'pre-tool-use-dispatch smoke OK: twenty-one passes and thirteen refusals, exit 0\n',
);
