import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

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

/** Ask the built guard about one payload; it must end cleanly in time. */
function ask(payload: string): Promise<{ readonly stdout: string; readonly stderr: string }> {
  return new Promise((answer) => {
    const child = spawn(process.execPath, [artefactPath], {
      cwd: repoRoot,
      // The policy judged is this checkout's, whatever session runs the smoke.
      env: { ...process.env, CLAUDE_PROJECT_DIR: repoRoot },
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
async function expectPass(name: string, payload: string): Promise<void> {
  const { stdout, stderr } = await ask(payload);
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
process.stdout.write('pre-tool-use-dispatch smoke OK: six passes and four refusals, exit 0\n');

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}
