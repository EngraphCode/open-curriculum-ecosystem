import assert from 'node:assert/strict';
import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';

import { nodeCheckPorts } from '../src/claude/alignment-check/node-io.js';
import { repoRoot } from './built-guard';
import { runCases, type SmokeCase } from './secrets-hook-fixture';
import { trustedShellPath } from './trusted-shell-directories';

/**
 * Production-shaped smoke for the built goal alignment hook
 * (`dist/src/bin/claude-alignment-check-hook.js`) and the watch beside it
 * (`agent-tools alignment-check watch`): the real programs over real files, in a throwaway project, with stand-ins for `claude`, `git` and `gh` first on `PATH`.
 *
 * It proves what the unit and integration tests cannot: the exit codes and the streams that the
 * harness reads, the state on disk between two events, and that a key of the shell does not reach the
 * agent. The stand-in `claude` reports whether it sees one.
 *
 * Not proven here: the harness, and that the real `claude` refuses what the check may not do.
 */

const HOOK = join(repoRoot, 'agent-tools', 'dist', 'src', 'bin', 'claude-alignment-check-hook.js');
const AGENT_TOOLS = join(repoRoot, 'agent-tools', 'dist', 'src', 'bin', 'agent-tools.js');
const KEPT = '.claude/logs/alignment-check';
const MAIN_SESSION = JSON.stringify({ hook_event_name: 'Stop', session_id: 'smoke' });
const RUN_TIMEOUT_MS = 30_000;

/** Reports whether a key of the shell reached it. */
const STAND_IN_CLAUDE = String.raw`#!/bin/sh
cat > /dev/null
echo "{\"is_error\":false,\"subtype\":\"success\",\"result\":\"key: ${'$'}{SMOKE_KEY:-none}\"}"
`;

/** Answers the three commands whose output is read as a path, and gives one branch for every other. */
const STAND_IN_GIT = `#!/bin/sh
case "$*" in
  *ls-tree*) echo aims/2000-01-01.md ;;
  *rev-parse*) echo "$SMOKE_CHECKOUT" ;;
  *) echo "1111 refs/heads/main" ;;
esac
`;

const TEMPLATE = '---\ndescription: Reports.\nclaude:\n  model: some-model\n---\n';

/** One throwaway project: its checkout, and a run of the hook or of the watch in it. */
interface SmokeProject {
  readonly checkout: string;
  readonly event: (payload: string) => SpawnSyncReturns<string>;
  readonly watch: () => SpawnSyncReturns<string>;
}

/** Run the work in a throwaway project with one clone beside its records. */
async function inProject(prove: (project: SmokeProject) => void): Promise<void> {
  // Git gives the checkout's path with every link in it resolved.
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'alignment-check-smoke-')));
  try {
    const checkout = join(root, 'work', 'tools');
    const bin = writeProject(root, checkout);
    const run = (args: readonly string[], input: string): SpawnSyncReturns<string> =>
      spawnSync(process.execPath, args, {
        cwd: checkout,
        input,
        encoding: 'utf8',
        timeout: RUN_TIMEOUT_MS,
        env: {
          CLAUDE_PROJECT_DIR: checkout,
          SMOKE_CHECKOUT: checkout,
          PATH: [bin, trustedShellPath()].join(delimiter),
          SMOKE_KEY: 'secret',
        },
      });
    prove({
      checkout,
      event: (payload) => run([HOOK], payload),
      watch: () => run([AGENT_TOOLS, 'alignment-check', 'watch'], ''),
    });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

/** Write the project's files and the stand-ins; the answer is the folder of the stand-ins. */
function writeProject(root: string, checkout: string): string {
  const records = join(root, 'office', 'ledger');
  const bin = join(root, 'bin');
  const templates = join(checkout, '.agent/sub-agents/templates');
  const kept = join(checkout, KEPT);
  for (const folder of [join(checkout, '.git'), kept, records, templates, bin]) {
    mkdirSync(folder, { recursive: true });
  }
  const settings = {
    records,
    repositories: 'list.json',
    goals: 'aims',
    leaveOut: [],
    minimumWaitMinutes: 60,
  };
  writeFileSync(join(kept, 'settings.json'), JSON.stringify(settings));
  const repositories = [
    { full_name: 'someone/ledger', access: 'read', workspace_folder: 'office' },
    { full_name: 'someone/tools', access: 'write', workspace_folder: 'work' },
  ];
  writeFileSync(join(records, 'list.json'), JSON.stringify({ repositories }));
  writeFileSync(join(templates, 'goal-alignment-reporter.md'), TEMPLATE);
  writeFileSync(join(bin, 'claude'), STAND_IN_CLAUDE, { mode: 0o755 });
  writeFileSync(join(bin, 'git'), STAND_IN_GIT, { mode: 0o755 });
  writeFileSync(join(bin, 'gh'), '#!/bin/sh\necho "[]"\n', { mode: 0o755 });
  return bin;
}

/** The harness reads silence as an exit of 0 with nothing on either stream. */
function assertSilent(result: SpawnSyncReturns<string>): void {
  assert.deepEqual([result.status, result.stdout, result.stderr], [0, '', '']);
}

const cases: readonly SmokeCase[] = [
  [
    'a check is reported by exit code 2 on stdout, kept, and not repeated within the minimum wait',
    () =>
      inProject(({ checkout, event }) => {
        const first = event(MAIN_SESSION);
        assert.deepEqual([first.status, first.stderr], [2, '']);
        assert.match(first.stdout, /key: none/u);
        const reports = join(checkout, KEPT, 'reports');
        const kept = readdirSync(reports).map((name) => readFileSync(join(reports, name), 'utf8'));
        assert.deepEqual(kept, ['key: none\n']);
        assertSilent(event(MAIN_SESSION));
      }),
  ],
  [
    'an event of an agent that the session started is passed over',
    () =>
      inProject(({ event }) => {
        assertSilent(event(JSON.stringify({ hook_event_name: 'PostToolUse', agent_id: 'a1' })));
      }),
  ],
  [
    'the watch prints the report on stdout, ends with 0, and leaves its place free',
    () =>
      inProject(({ checkout, watch }) => {
        const watched = watch();
        assert.deepEqual([watched.status, watched.stderr], [0, '']);
        assert.match(watched.stdout, /key: none/u);
        assert.equal(readdirSync(join(checkout, KEPT)).includes('watch.json'), false);
      }),
  ],
  [
    'a command that ended, and left its output held open, runs out of time',
    async () => {
      const ran = await nodeCheckPorts.run({
        command: '/bin/sh',
        args: ['-c', 'sleep 3 & exit 0'],
        cwd: repoRoot,
        environment: { PATH: trustedShellPath() },
        input: '',
        limitMs: 500,
      });
      assert.deepEqual(ran, { ok: false, error: '/bin/sh ran out of time' });
    },
  ],
];

await runCases('alignment-check', cases);
