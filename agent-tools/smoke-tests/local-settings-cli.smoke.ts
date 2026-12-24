import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  closeSync,
  fstatSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { runLocalSettings } from '../src/local-settings/command.js';
import { nodeSettingsFile, readText } from '../src/local-settings/settings-file-node.js';

/**
 * CLI smoke for the `local-settings` command, on a made settings file in a folder of its own.
 *
 * The built command is run without a terminal, as an agent or a script would run it: it must refuse,
 * and leave the file alone. The change itself is then run from the command's own parts on the real
 * disk, with an answer given in place of a typed one. The command has no option that does so. The
 * sound's lines go in and come out, the file ends as it began with its access rights, no other file
 * is left, and a secret in it is never shown, also when it cannot be parsed.
 */

const COMMAND = fileURLToPath(new URL('../dist/src/bin/local-settings.js', import.meta.url));
const SOUND = fileURLToPath(new URL('../local-settings/presence-sound.json', import.meta.url));
const SECRET = 'a-made-secret';
const BEFORE = `${JSON.stringify({ env: { TOKEN: SECRET }, hooks: { PreToolUse: [] } }, undefined, 2)}\n`;

const checkout = mkdtempSync(join(tmpdir(), 'local-settings-smoke-'));
const folder = join(checkout, '.claude');
const file = join(folder, 'settings.local.json');

/** What is wrong with one run: its exit code, or a secret that it showed. */
function judge(
  what: string,
  expected: number,
  run: { readonly exitCode: number | null; readonly said: string },
): readonly string[] {
  return run.exitCode === expected && !run.said.includes(SECRET)
    ? []
    : [`${what}: expected exit ${String(expected)}, got ${String(run.exitCode)}`];
}

/** Run the built command, with no terminal. */
function judgeCommand(expected: number, ...argv: readonly string[]): readonly string[] {
  const { status, stdout, stderr } = spawnSync(process.execPath, [COMMAND, ...argv], {
    cwd: checkout,
    encoding: 'utf8',
  });
  return judge(`the command, ${argv.join(' ')}`, expected, {
    exitCode: status,
    said: `${stdout}${stderr}`,
  });
}

/** Make the change on disk, with `yes` as the person's answer. */
function judgeChange(action: string, expected: number): readonly string[] {
  const shown: string[] = [];
  const { exitCode, output, errors } = runLocalSettings({
    argv: [action, SOUND],
    person: {
      atTerminal: true,
      ask: (lines) => {
        shown.push(...lines);
        return 'yes';
      },
    },
    readLines: (path) => readText(path, 'the lines file'),
    settings: nodeSettingsFile(file),
  });
  return judge(action, expected, { exitCode, said: [...shown, ...output, ...errors].join('\n') });
}

/** What is wrong with the file on disk. */
function judgeFile(moment: string, holds: (text: string) => boolean): readonly string[] {
  const alone = readdirSync(folder).length === 1;
  const opened = openSync(file, 'r');
  try {
    const mode = fstatSync(opened).mode & 0o777;
    return holds(readFileSync(opened, 'utf8')) && alone && mode === 0o600
      ? []
      : [`${moment}: the file, its folder or its access rights are not as they should be`];
  } finally {
    closeSync(opened);
  }
}

try {
  mkdirSync(folder);
  writeFileSync(file, BEFORE);
  chmodSync(file, 0o600);
  const faults = [
    ...judgeCommand(0, '--help'),
    ...judgeCommand(2, 'nowhere', SOUND),
    ...judgeCommand(1, 'add', SOUND),
    ...judgeFile('after the refusal', (text) => text === BEFORE),
    ...judgeChange('add', 0),
    ...judgeFile('after add', (text) => text.includes('presence.js') && text.includes(SECRET)),
    ...judgeChange('add', 0),
    ...judgeChange('remove', 0),
    ...judgeFile('after remove', (text) => text === BEFORE),
  ];
  const broken = `{"env": {"TOKEN": "${SECRET}"`;
  writeFileSync(file, broken);
  faults.push(...judgeChange('add', 1), ...judgeFile('when broken', (text) => text === broken));
  faults.forEach((fault) => process.stderr.write(`local-settings CLI smoke: ${fault}\n`));
  if (faults.length === 0) {
    process.stdout.write(
      'local-settings CLI smoke OK: refused without a terminal, changed on yes\n',
    );
  }
  process.exitCode = faults.length === 0 ? 0 : 1;
} finally {
  rmSync(checkout, { recursive: true });
}
