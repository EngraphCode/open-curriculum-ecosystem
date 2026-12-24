/**
 * The `local-settings` command, which the human engineer runs: it puts given lines into this
 * computer's Claude Code settings, or takes them out.
 *
 * @packageDocumentation
 */

import { err, flatMap, map, ok, type Result } from '@oaknational/result';

import { type CommandRun } from '../core/terminal-output.js';
import { addLines, removeLines } from './edit-settings.js';
import { describeLine, parseSettingsLines, type SettingsLine } from './settings-lines.js';

/** The settings file. No error that it gives carries any of the file's content. */
export interface SettingsFile {
  readonly path: string;
  readonly read: () => Result<string, Error>;
  /** Replace `before` by `after` whole, or change nothing, also when the file is no longer `before`. */
  readonly replace: (before: string, after: string) => Result<void, Error>;
}

/** The person who runs the command. */
export interface Person {
  /** Whether both what is printed and what is typed go through a terminal. */
  readonly atTerminal: boolean;
  /** Show them these lines, and give the line that they type. */
  readonly ask: (shown: readonly string[]) => string;
}

/** The call, the person who made it, and the two files it works on. */
export interface LocalSettingsInput {
  readonly argv: readonly string[];
  readonly person: Person;
  readonly readLines: (path: string) => Result<string, Error>;
  readonly settings: SettingsFile;
}

const USAGE = [
  'Usage: local-settings add <lines file>      put its lines into .claude/settings.local.json',
  '       local-settings remove <lines file>   take the same lines out again',
  '       local-settings --help                print this',
  'It shows the lines and asks first, so it works only in a terminal.',
  'A lines file is JSON with `env`, `hooks` or both, laid out as in a settings file.',
  'Exit codes: 0 done, or nothing to do; 1 nothing was changed, with the reason; 2 a wrong call.',
  'Example: pnpm agent-tools:local-settings add agent-tools/local-settings/presence-sound.json',
];

const ACTIONS = {
  add: { change: addLines, ask: 'These lines go into', nothing: 'They are all there already.' },
  remove: {
    change: removeLines,
    ask: 'These lines are taken out of',
    nothing: 'None of them is there.',
  },
};

/** Run the command. */
export function runLocalSettings({
  argv,
  person,
  readLines,
  settings,
}: LocalSettingsInput): CommandRun {
  const [word, linesFile, ...rest] = argv;
  if (word === '--help') {
    return { exitCode: 0, output: USAGE, errors: [] };
  }
  if ((word !== 'add' && word !== 'remove') || linesFile === undefined || rest.length > 0) {
    const error = 'local-settings takes add or remove, and then one lines file.';
    return { exitCode: 2, output: [], errors: [error, ...USAGE] };
  }
  const lines = person.atTerminal
    ? flatMap(readLines(linesFile), parseSettingsLines)
    : err(new Error('a person must run this, in a terminal'));
  const said = flatMap(lines, (parsed) => changeSettings(word, parsed, { person, settings }));
  return said.ok
    ? { exitCode: 0, output: [said.value], errors: [] }
    : { exitCode: 1, output: [], errors: [`Nothing was changed: ${said.error.message}.`] };
}

/** Make the change if the person confirms it, and give what to say of it. */
function changeSettings(
  action: keyof typeof ACTIONS,
  lines: readonly SettingsLine[],
  { person, settings }: Pick<LocalSettingsInput, 'person' | 'settings'>,
): Result<string, Error> {
  const { change, ask, nothing } = ACTIONS[action];
  const before = settings.read();
  if (!before.ok) {
    return before;
  }
  const edit = change(before.value, lines);
  if (!edit.ok) {
    return edit;
  }
  if (edit.value.changed.length === 0) {
    return ok(`${nothing} Nothing was changed.`);
  }
  const answer = person.ask([
    `${ask} ${settings.path}:`,
    ...edit.value.changed.map((line) => describeLine(line)),
    'Nothing else in the file changes. Type yes to go on:',
  ]);
  if (answer !== 'yes') {
    return err(new Error('the answer was not yes'));
  }
  return map(settings.replace(before.value, edit.value.text), () => 'Done.');
}
