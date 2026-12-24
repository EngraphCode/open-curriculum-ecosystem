import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * CLI smoke for the built `local-settings` command, on a made settings file in a folder of its own:
 * the sound's lines go in and come out, the file ends as it began with its access rights, no other
 * file is left, and a secret in it is never printed, also when it cannot be parsed.
 */

const COMMAND = fileURLToPath(new URL('../dist/src/bin/local-settings.js', import.meta.url));
const SOUND = fileURLToPath(new URL('../local-settings/presence-sound.json', import.meta.url));
const SECRET = 'a-made-secret';
const BEFORE = `${JSON.stringify({ env: { TOKEN: SECRET }, hooks: { PreToolUse: [] } }, undefined, 2)}\n`;

const checkout = mkdtempSync(join(tmpdir(), 'local-settings-smoke-'));
const folder = join(checkout, '.claude');
const file = join(folder, 'settings.local.json');

/** Run the command, and give what is wrong with it: its exit code, or a secret that it printed. */
function judge(action: string, exitCode: number): readonly string[] {
  const { status, stdout, stderr } = spawnSync(process.execPath, [COMMAND, action, SOUND], {
    cwd: checkout,
    encoding: 'utf8',
  });
  const said = `${stdout}${stderr}`;
  return status === exitCode && !said.includes(SECRET)
    ? []
    : [`${action}: expected exit ${String(exitCode)}, got ${String(status)}`];
}

/** What is wrong with the file on disk. */
function judgeFile(moment: string, holds: (text: string) => boolean): readonly string[] {
  const alone = readdirSync(folder).length === 1;
  const mode = statSync(file).mode & 0o777;
  return holds(readFileSync(file, 'utf8')) && alone && mode === 0o600
    ? []
    : [`${moment}: the file, its folder or its access rights are not as they should be`];
}

try {
  mkdirSync(folder);
  writeFileSync(file, BEFORE);
  chmodSync(file, 0o600);
  const faults = [
    ...judge('add', 0),
    ...judgeFile('after add', (text) => text.includes('afplay') && text.includes(SECRET)),
    ...judge('add', 0),
    ...judge('remove', 0),
    ...judgeFile('after remove', (text) => text === BEFORE),
  ];
  const broken = `{"env": {"TOKEN": "${SECRET}"`;
  writeFileSync(file, broken);
  faults.push(...judge('add', 1), ...judgeFile('when broken', (text) => text === broken));
  faults.forEach((fault) => process.stderr.write(`local-settings CLI smoke: ${fault}\n`));
  if (faults.length === 0) {
    process.stdout.write('local-settings CLI smoke OK: lines added and removed, nothing else\n');
  }
  process.exitCode = faults.length === 0 ? 0 : 1;
} finally {
  rmSync(checkout, { recursive: true });
}
