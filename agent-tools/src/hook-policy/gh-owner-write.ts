import { MAX_NESTED_SCAN_DEPTH } from './argv-nested.js';
import { placedCommands } from './command-place.js';
import type { ReadCommands } from './command-reading.js';
import { isApiReadOrReview } from './gh-api-request.js';
import { readCommandWord, type CommandWord, type ShellState } from './gh-command-word.js';
import { exportedAfter } from './gh-exports.js';
import { asksForHelp, isListedRead } from './gh-reads.js';
import { followLengths, namesWithin } from './minted-names.js';
import { interpreterScriptWords } from '../shell/interpreter-script.js';
import { segmentCommand, type ShellWord } from '../shell/shell-words.js';

/**
 * Whether a command line runs a `gh` command that could write to GitHub with
 * no token of its own, so that the write would appear under the name of the
 * person signed in to `gh`. The default is closed: every `gh` invocation is
 * such a write unless a non-empty `GH_TOKEN` stands on its own command or is
 * exported before it, or the tables list it as a read or a review submission.
 * A minted token counts once its length is read (`minted-names.ts`), and `auth`
 * commands are judged whatever the token.
 *
 * @packageDocumentation
 */

type Segments = readonly (readonly ShellWord[])[];

/** Where a run of segments stands: how deep it is nested, and what reaches it from outside. */
interface Level extends ShellState {
  readonly depth: number;
  /** Whether what the commands print is the whole value of an assignment that stands alone. */
  readonly captured: boolean;
  /** The folder the command runs in; `undefined` where it is not known. */
  readonly folder: () => string | undefined;
}

/** Judges one command by its words and by where it stands. */
type CommandTest = (command: CommandWord, level: Level) => boolean;

function passes(command: CommandWord, { captured, reading }: Level): boolean {
  const args = command.args.map((word) => word.text);
  if (args.length === 0) {
    // Bare `gh` prints its help, but with words added by `xargs` it is any command.
    return !command.appendsArgs;
  }
  if (asksForHelp(args)) {
    return true;
  }
  return args[0] === 'api'
    ? isApiReadOrReview(command.args.slice(1), reading, command.appendsArgs)
    : isListedRead(args, captured);
}

/** Whether a word is an assignment whose whole value one command substitution gives. */
function isCapture({ text, nested }: ShellWord): boolean {
  return nested.length === 1 && /^\w+=(?:\$\([^]*\)|`[^]*`)$/u.test(text);
}

/** Whether a command nested in the segment passes the test: one in a substitution's body, or in a script a shell is given. */
function nestedHolds(
  words: readonly ShellWord[],
  command: CommandWord,
  level: Level,
  test: CommandTest,
): boolean {
  if (level.depth >= MAX_NESTED_SCAN_DEPTH) {
    return false;
  }
  const depth = level.depth + 1;
  const scripts = interpreterScriptWords(words).map((word) => word.text);
  // A substitution runs before the assignments on its command take effect; a script runs after.
  return (
    words.some((word) => {
      const captured = command.name === '' && isCapture(word);
      return word.nested.some((body) =>
        levelHolds(segmentCommand(body), { ...level, depth, captured }, test),
      );
    }) ||
    scripts.some((script) =>
      levelHolds(
        segmentCommand(script),
        { ...level, depth, exported: command.token, repository: command.repository },
        test,
      ),
    )
  );
}

/** Whether a segment read as text is an assignment whose value, a substitution, is the segment after it. */
function awaitsValue(words: readonly ShellWord[], command: CommandWord): boolean {
  return command.name === '' && /^\w+=$/u.test(words.at(-1)?.text ?? '');
}

/** Whether a token excuses the command: `gh auth` can print the stored credential whatever token is set. */
function isExcused({ token, args }: CommandWord): boolean {
  return token && args[0]?.text !== 'auth';
}

/** Whether the command is `gh` making such a write. */
function writesUnnamed(command: CommandWord, level: Level): boolean {
  return command.name === 'gh' && !isExcused(command) && !passes(command, level);
}

function levelHolds(segments: Segments, outer: Level, test: CommandTest): boolean {
  let level: Level = { ...outer, names: namesWithin(outer.names) };
  // The folders are followed once for the whole level, and only where a test asks for one.
  let placed: ReturnType<typeof placedCommands> | undefined;
  const folderAt = (at: number) =>
    (placed ??= placedCommands(segments, outer.folder()))[at]?.folder;
  for (const [at, words] of segments.entries()) {
    level = { ...level, folder: () => folderAt(at) };
    const command = readCommandWord(words, level);
    if (test(command, level) || nestedHolds(words, command, level, test)) {
      return true;
    }
    followLengths(level.names, words, level.reading);
    level = {
      ...level,
      ...exportedAfter(command, level),
      captured: level.reading === 'text' ? awaitsValue(words, command) : level.captured,
    };
  }
  return false;
}

/**
 * Whether a command passes the test in any of a line's readings, the line run
 * in `folder`. Each is judged from the start with nothing exported, so a token
 * counts only in the reading that gives it. In a reading of the line's text,
 * whose quoting is blanked, a substitution's body stands beside the commands.
 */
export function someCommandWord(
  readings: readonly ReadCommands[],
  test: CommandTest,
  folder?: string,
): boolean {
  return readings.some(({ segments, reading }) =>
    levelHolds(
      segments,
      {
        depth: 0,
        exported: false,
        repository: '',
        captured: false,
        names: namesWithin(null),
        reading,
        folder: () => folder,
      },
      test,
    ),
  );
}

/** Whether a line runs such a write in any of its readings. */
export function writesAsOwner(readings: readonly ReadCommands[]): boolean {
  return someCommandWord(readings, writesUnnamed);
}
