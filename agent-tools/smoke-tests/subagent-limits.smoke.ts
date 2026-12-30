import assert from 'node:assert/strict';
import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { repoRoot } from './built-guard';
import { runCases, type SmokeCase } from './secrets-hook-fixture';

/**
 * Production-shaped smoke for the built hook on how long subagents run
 * (`dist/src/bin/claude-subagent-limits-hook.js`): the real program over real files, in a throwaway folder.
 *
 * It proves the exit codes and the streams that the harness reads, and the state on disk between two
 * events. Not proven here: the harness, and the one wait of `--at-limit`, which takes half an hour.
 */

const HOOK = join(repoRoot, 'agent-tools', 'dist', 'src', 'bin', 'claude-subagent-limits-hook.js');
const RUN_TIMEOUT_MS = 30_000;

/** Run the work in a throwaway project whose session has one agent, started long ago. */
async function inProject(
  prove: (event: (payload: string) => SpawnSyncReturns<string>, transcript: string) => void,
): Promise<void> {
  const root = mkdtempSync(join(tmpdir(), 'subagent-limits-smoke-'));
  try {
    const transcript = join(root, 's1.jsonl');
    const agents = join(root, 's1', 'subagents');
    mkdirSync(agents, { recursive: true });
    writeFileSync(transcript, '');
    const started = {
      type: 'user',
      timestamp: '2000-01-01T00:00:00.000Z',
      message: { content: 'the job' },
    };
    writeFileSync(join(agents, 'agent-a1.jsonl'), `${JSON.stringify(started)}\n`);
    prove(
      (payload) =>
        spawnSync(process.execPath, [HOOK], {
          cwd: root,
          input: payload,
          encoding: 'utf8',
          timeout: RUN_TIMEOUT_MS,
          env: { CLAUDE_PROJECT_DIR: root },
        }),
      transcript,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

const cases: readonly SmokeCase[] = [
  [
    'an agent over the limit is told of by exit code 2 on stdout, and once',
    () =>
      inProject((event, transcript) => {
        const payload = JSON.stringify({ session_id: 's1', transcript_path: transcript });
        const first = event(payload);
        assert.deepEqual([first.status, first.stderr], [2, '']);
        assert.match(first.stdout, /a1: \d+ minutes/u);
        const second = event(payload);
        assert.deepEqual([second.status, second.stdout, second.stderr], [0, '', '']);
      }),
  ],
  [
    'a payload that names no session ends with 1 and wakes nobody',
    () =>
      inProject((event) => {
        const result = event('{}');
        assert.deepEqual([result.status, result.stdout], [1, '']);
        assert.match(result.stderr, /session_id/u);
      }),
  ],
];

await runCases('subagent-limits', cases);
