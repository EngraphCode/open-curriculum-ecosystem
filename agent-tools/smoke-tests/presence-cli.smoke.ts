import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * CLI smoke for the built `presence` command, with a state directory of its own: "I'm away" is kept
 * from one run to the next and gives its exit code, and "I'm back" removes it. What is measured on
 * the computer that runs this is not judged, only that it is one of the three answers.
 */

const COMMAND = fileURLToPath(new URL('../dist/src/bin/presence.js', import.meta.url));
const state = mkdtempSync(join(tmpdir(), 'presence-smoke-'));

const EXIT_CODES = new Map([
  ['here', 0],
  ['away', 10],
  ['unknown', 11],
]);

function run(...argv: readonly string[]): {
  readonly status: number | null;
  readonly first: string;
} {
  const env = { ...process.env, XDG_STATE_HOME: state };
  const { status, stdout } = spawnSync(process.execPath, [COMMAND, ...argv], {
    encoding: 'utf8',
    env,
  });
  return { status, first: stdout.split('\n')[0] ?? '' };
}

try {
  const recorded = run('away');
  const away = run();
  const forgotten = run('back');
  const left = readdirSync(join(state, 'practice-presence'));
  const measured = run();
  const help = run('--help');
  const unknownWord = run('nowhere');
  const faults = [
    recorded.status === 0 ? '' : `away ended with ${String(recorded.status)}`,
    away.status === 10 && away.first === 'away' ? '' : `after away: ${JSON.stringify(away)}`,
    forgotten.status === 0 && left.length === 0 ? '' : `back left ${left.join(', ')}`,
    help.status === 0 && help.first.startsWith('Usage:') ? '' : `--help: ${JSON.stringify(help)}`,
    unknownWord.status === 2 && unknownWord.first === ''
      ? ''
      : `an unknown word: ${JSON.stringify(unknownWord)}`,
    EXIT_CODES.get(measured.first) === measured.status
      ? ''
      : `measured: ${JSON.stringify(measured)}`,
  ].filter((fault) => fault !== '');
  faults.forEach((fault) => process.stderr.write(`presence CLI smoke: ${fault}\n`));
  if (faults.length === 0) {
    process.stdout.write('presence CLI smoke OK: away kept and forgotten, an answer measured\n');
  }
  process.exitCode = faults.length === 0 ? 0 : 1;
} finally {
  rmSync(state, { recursive: true });
}
