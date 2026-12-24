/**
 * The `local-settings` command, which the human engineer runs: it puts given lines into this
 * computer's Claude Code settings, or takes them out.
 *
 * @packageDocumentation
 */

import { flatMap, map, ok, type Result } from '@oaknational/result';

import { type CommandRun } from '../core/terminal-output.js';
import { addLines, removeLines } from './edit-settings.js';
import { describeLine, parseSettingsLines, type SettingsLine } from './settings-lines.js';

/** The settings file. No error that it gives carries any of the file's content. */
export interface SettingsFile {
  readonly read: () => Result<string, Error>;
  /** Replace `before` by `after` whole, or change nothing, also when the file is no longer `before`. */
  readonly replace: (before: string, after: string) => Result<void, Error>;
}

/** The call, and the two files it works on. */
export interface LocalSettingsInput {
  readonly argv: readonly string[];
  readonly readLines: (path: string) => Result<string, Error>;
  readonly settings: SettingsFile;
}

const USAGE = [
  'Usage: local-settings add <lines file>      put its lines into .claude/settings.local.json',
  '       local-settings remove <lines file>   take the same lines out again',
  '       local-settings --help                print this',
  'A lines file is JSON with `env`, `hooks` or both, laid out as in a settings file.',
  'Exit codes: 0 done, or nothing to do; 1 nothing was changed, with the reason; 2 a wrong call.',
  'Example: pnpm agent-tools:local-settings add agent-tools/local-settings/presence-sound.json',
];

const ACTIONS = {
  add: { change: addLines, changed: 'Added', nothing: 'They are all there already.' },
  remove: { change: removeLines, changed: 'Removed', nothing: 'None of them is there.' },
};

/** Run the command. */
export function runLocalSettings({ argv, readLines, settings }: LocalSettingsInput): CommandRun {
  const [word, linesFile, ...rest] = argv;
  if (word === '--help') {
    return { exitCode: 0, output: USAGE, errors: [] };
  }
  if ((word !== 'add' && word !== 'remove') || linesFile === undefined || rest.length > 0) {
    const error = 'local-settings takes add or remove, and then one lines file.';
    return { exitCode: 2, output: [], errors: [error, ...USAGE] };
  }
  const lines = flatMap(readLines(linesFile), parseSettingsLines);
  const said = flatMap(lines, (parsed) => changeSettings(word, parsed, settings));
  return said.ok
    ? { exitCode: 0, output: said.value, errors: [] }
    : { exitCode: 1, output: [], errors: [`Nothing was changed: ${said.error.message}.`] };
}

/** Make the change, and give what to say of it. */
function changeSettings(
  action: keyof typeof ACTIONS,
  lines: readonly SettingsLine[],
  settings: SettingsFile,
): Result<readonly string[], Error> {
  const { change, changed, nothing } = ACTIONS[action];
  const before = settings.read();
  if (!before.ok) {
    return before;
  }
  const edit = change(before.value, lines);
  if (!edit.ok) {
    return edit;
  }
  if (edit.value.changed.length === 0) {
    return ok([`${nothing} Nothing was changed.`]);
  }
  const said = [
    ...edit.value.changed.map((line) => `${changed} ${describeLine(line)}`),
    'Nothing else in the file was changed.',
  ];
  return map(settings.replace(before.value, edit.value.text), () => said);
}
