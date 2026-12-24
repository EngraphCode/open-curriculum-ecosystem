import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Measures what one redraw of the built statusline costs. Run by hand, before and
 * after a change to it, on macOS or Linux; it judges nothing and is no smoke test:
 *
 *   pnpm -C agent-tools statusline-cost [folder the session works in]
 *
 * It gives the processor time of a redraw with every process it starts, the time
 * by the clock, and git's commands. A busy computer raises both times, so compare
 * figures taken one after the other.
 */

const REDRAWS = 20;
const CHECKOUT = fileURLToPath(new URL('../../', import.meta.url));
const SHIM = join(CHECKOUT, '.claude/scripts/statusline-identity.mjs');
const REPEAT = 'i=0; while [ $i -lt "$1" ]; do "$2" "$3" < "$4" > "$5"; i=$((i+1)); done';

const [folder = CHECKOUT] = process.argv.slice(2);
const scratch = mkdtempSync(join(tmpdir(), 'statusline-cost-'));
const payload = join(scratch, 'payload.json');
const trace = join(scratch, 'git-trace');

function redraw(times: number, more: Record<string, string> = {}): string {
  const args = [REPEAT, 'sh', String(times), process.execPath, SHIM, payload, join(scratch, 'out')];
  const { status, stderr } = spawnSync('/usr/bin/time', ['-p', 'sh', '-c', ...args], {
    env: { ...process.env, CLAUDE_PROJECT_DIR: CHECKOUT, XDG_STATE_HOME: scratch, ...more },
    encoding: 'utf8',
  });
  if (status !== 0) {
    throw new Error(`the redraws ended with ${String(status)}: ${stderr}`);
  }
  return stderr;
}

/** Milliseconds for each redraw, from the lines of `time -p` with these names. */
function perRedraw(report: string, names: readonly string[]): string {
  const seconds = names.map((name) =>
    Number(new RegExp(String.raw`^${name} ([\d.]+)$`, 'mu').exec(report)?.[1]),
  );
  return ((seconds.reduce((sum, value) => sum + value, 0) * 1000) / REDRAWS).toFixed(0);
}

try {
  const input = { session_id: 'statusline-cost', workspace: { current_dir: folder } };
  writeFileSync(payload, JSON.stringify(input));
  const report = redraw(REDRAWS);
  redraw(1, { GIT_TRACE: trace });
  const commands = readFileSync(trace, 'utf8').match(/(?<=trace: built-in: ).*/gu) ?? [];
  process.stdout.write(
    `a redraw, over ${String(REDRAWS)}: ${perRedraw(report, ['user', 'sys'])} ms of processor time, ` +
      `${perRedraw(report, ['real'])} ms by the clock\n` +
      commands.map((command) => `  ${command}\n`).join(''),
  );
} finally {
  rmSync(scratch, { recursive: true });
}
