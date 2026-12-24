import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * CLI smoke for the built `session-cost` command, over an invented transcript on disk: it prints
 * the sum of a session with one call, and answers a wrong call with how it is called.
 */

const COMMAND = fileURLToPath(new URL('../dist/src/bin/session-cost.js', import.meta.url));
const SESSION = '00000000-0000-4000-8000-000000000001';

const project = mkdtempSync(join(tmpdir(), 'session-cost-smoke-'));

/** Say what is wrong with a run, or nothing. */
function judge(argv: readonly string[], exitCode: number, said: string): readonly string[] {
  const ran = spawnSync(process.execPath, [COMMAND, ...argv], { cwd: project, encoding: 'utf8' });
  const all = `${ran.stdout}${ran.stderr}`;
  return ran.status === exitCode && all.includes(said)
    ? []
    : [`expected exit ${String(exitCode)} and "${said}", got ${String(ran.status)}\n${all}`];
}

try {
  const call = {
    type: 'assistant',
    uuid: 'row-1',
    requestId: 'request-1',
    timestamp: '2027-01-04T10:00:00.000Z',
    message: { id: 'call-1', model: 'claude-opus-5-6', usage: { input_tokens: 1_000_000 } },
  };
  writeFileSync(join(project, `${SESSION}.jsonl`), `${JSON.stringify(call)}\n`);
  const faults = [
    ...judge([SESSION, '--project', '.'], 0, 'Sum: $4.00\n'),
    ...judge([SESSION], 2, 'Usage: '),
  ];
  faults.forEach((fault) => process.stderr.write(`session-cost CLI smoke: ${fault}\n`));
  if (faults.length === 0) {
    process.stdout.write('session-cost CLI smoke OK: a sum printed, a wrong call answered\n');
  }
  process.exitCode = faults.length === 0 ? 0 : 1;
} finally {
  rmSync(project, { recursive: true });
}
