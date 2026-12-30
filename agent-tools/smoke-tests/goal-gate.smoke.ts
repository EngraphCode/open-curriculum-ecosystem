import assert from 'node:assert/strict';
import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { repoRoot } from './built-guard';
import { runCases, type SmokeCase } from './secrets-hook-fixture';
import { trustedShellPath } from './trusted-shell-directories';

/**
 * Production-shaped smoke for the built goal gate (`dist/src/bin/claude-goal-gate-hook.js`), through the
 * wrapper that the harness calls: the exit codes and the stdout that the harness reads, and the log on disk,
 * over real files in a throwaway checkout.
 *
 * Not proven here: the harness, and that `.claude/settings.json` registers the gate.
 */

const WRAPPER = join(repoRoot, '.claude', 'hooks', 'run-pretooluse-guard.mjs');
const GATE = 'agent-tools/dist/src/bin/claude-goal-gate-hook.js';
const KEPT = '.claude/logs/alignment-check';
const RUN_TIMEOUT_MS = 30_000;

const PREFIXES = `@prefix : <https://example.org/oce/planning/> .
@prefix p: <https://example.org/oce/planning#> .
`;

/** A throwaway checkout with a goal in hand, and a run of the gate over it. */
interface SmokeGate {
  readonly kept: string;
  readonly start: (payload: string) => SpawnSyncReturns<string>;
}

async function inCheckout(prove: (gate: SmokeGate) => void): Promise<void> {
  const root = mkdtempSync(join(tmpdir(), 'goal-gate-smoke-'));
  try {
    const kept = join(root, KEPT);
    const delivery = join(root, 'delivery-plans');
    const work = join(root, 'work-plans');
    const built = join(root, 'agent-tools/dist/src/bin');
    for (const folder of [kept, delivery, work, built]) {
      mkdirSync(folder, { recursive: true });
    }
    const real = JSON.stringify(join(repoRoot, GATE));
    writeFileSync(join(root, 'package.json'), '{"type":"module"}');
    writeFileSync(join(root, GATE), `import ${real};\n`);
    const plan = join(delivery, 'bake-1.ttl');
    writeFileSync(plan, `${PREFIXES}:d a p:DeliveryPlan .\n:one p:toPlan :w .\n`);
    writeFileSync(
      join(work, 'bake-1-01.ttl'),
      `${PREFIXES}:w a p:WorkPlan .\n:two p:toPlan :d .\n`,
    );
    const goal = { goal: 4, says: 'The bread is good.', plan, session: 'aaaaaa' };
    const given = { words: 'Bake now.', at: '2000-01-01T08:00:00Z' };
    writeFileSync(join(kept, 'goal-in-hand.json'), JSON.stringify({ ...goal, ...given }));
    prove({
      kept,
      start: (payload) =>
        spawnSync(process.execPath, [WRAPPER, GATE], {
          cwd: root,
          input: payload,
          encoding: 'utf8',
          timeout: RUN_TIMEOUT_MS,
          env: { CLAUDE_PROJECT_DIR: root, PATH: trustedShellPath() },
        }),
    });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

/** The payload of a start in the session that leads. */
function call(prompt: string): string {
  const input = { subagent_type: 'implementer', description: 'A job', prompt };
  return JSON.stringify({ session_id: 'aaaaaa11', tool_name: 'Agent', tool_input: input });
}

const cases: readonly SmokeCase[] = [
  [
    'a start for a work plan of the goal passes in silence, one with none is refused, and both are logged',
    () =>
      inCheckout(({ kept, start }) => {
        const passed = start(call('Work plan: bake-1-01.ttl'));
        assert.deepEqual([passed.status, passed.stdout, passed.stderr], [0, '', '']);
        const refused = start(call('Tidy up.'));
        assert.equal(refused.status, 0);
        assert.match(refused.stdout, /"permissionDecision":"deny"/u);
        const log = readFileSync(join(kept, 'starts.jsonl'), 'utf8').trimEnd().split('\n');
        assert.equal(log.length, 2);
      }),
  ],
  [
    'a payload that cannot be read is refused by exit code 2',
    () =>
      inCheckout(({ start }) => {
        assert.equal(start('no json').status, 2);
      }),
  ],
];

await runCases('goal-gate', cases);
