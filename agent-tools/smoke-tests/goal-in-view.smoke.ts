import assert from 'node:assert/strict';
import type { SpawnSyncReturns } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  inThrowawayProject,
  registeredHookCommand,
  runRegisteredCommand,
} from './registered-hook-command-fixture.js';
import { runCases, type SmokeCase } from './secrets-hook-fixture.js';

/**
 * Production-shaped smoke for the goal in view: the command that `.claude/settings.json` registers for
 * `Agent|Workflow`, with its wrapper and the built `dist/src/bin/claude-goal-in-view-hook.js`. It proves the
 * exit codes and the stdout that the harness reads, and the log on disk, in a throwaway project.
 *
 * Not proven here: the harness.
 */

const COMMAND = registeredHookCommand('PreToolUse', 'Agent|Workflow');
const KEPT = '.claude/logs/alignment-check';

/** The payload of a start in the session that leads. */
const START = JSON.stringify({
  session_id: 'aaaaaa11',
  tool_name: 'Agent',
  tool_input: { subagent_type: 'implementer', description: 'A job', prompt: 'Tidy up.' },
});

/** Give a project a goal in hand and a report of drift; the answer is the folder that holds them. */
function layFiles(project: string): string {
  const kept = join(project, KEPT);
  mkdirSync(join(kept, 'reports'), { recursive: true });
  const goal = { goal: 4, says: 'The bread is good.', plan: '/plans/bake-1.ttl' };
  const given = { session: 'aaaaaa', words: 'Bake now.', at: '2000-01-01T08:00:00Z' };
  writeFileSync(join(kept, 'goal-in-hand.json'), JSON.stringify({ ...goal, ...given }));
  const report = 'Verdict: drifting\n- The shed is painted: none, since nobody bakes in it.\n';
  writeFileSync(join(kept, 'reports', '2000-01-01T09-00-00.000Z.md'), report);
  return kept;
}

function start(project: string, input: string): SpawnSyncReturns<string> {
  return runRegisteredCommand(COMMAND, project, { input, stdio: 'pipe' });
}

const cases: readonly SmokeCase[] = [
  [
    'a start goes ahead with the goal, its plan and the last judgement beside it, and is logged',
    () =>
      inThrowawayProject((project) => {
        const kept = layFiles(project);
        const shown = start(project, START);
        assert.deepEqual([shown.status, shown.stderr], [0, '']);
        for (const words of ['The bread is good.', '/plans/bake-1.ttl', 'Verdict: drifting']) {
          assert.ok(shown.stdout.includes(words), words);
        }
        assert.doesNotMatch(shown.stdout, /permissionDecision/u);
        const log = readFileSync(join(kept, 'starts.jsonl'), 'utf8').trimEnd().split('\n');
        assert.equal(log.length, 1);
      }),
  ],
  [
    'a payload that cannot be read is a logged fault that lets the start go ahead',
    () =>
      inThrowawayProject((project) => {
        layFiles(project);
        const failed = start(project, 'no json');
        assert.deepEqual([failed.status, failed.stdout], [1, '']);
        const log = readFileSync(join(project, '.claude/logs/hook-errors.log'), 'utf8');
        assert.match(log, /no payload that it can read/u);
      }),
  ],
];

await runCases('goal-in-view', cases);
