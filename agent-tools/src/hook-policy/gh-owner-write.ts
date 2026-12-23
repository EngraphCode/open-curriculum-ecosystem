import { MAX_NESTED_SCAN_DEPTH } from './argv-nested.js';
import { isApiReadOrReview } from './gh-api-request.js';
import {
  exportedAfter,
  readCommandWord,
  type CommandWord,
  type LineReading,
} from './gh-command-word.js';
import { isListedRead } from './gh-reads.js';
import { interpreterScriptWords } from '../shell/interpreter-script.js';
import { segmentCommand, type ShellWord } from '../shell/shell-words.js';

/**
 * Whether a command line runs a `gh` command that could write to GitHub with
 * no token of its own, so that the write would appear under the name of the
 * person signed in to `gh`. The default is closed: every `gh` invocation is
 * such a write unless a non-empty `GH_TOKEN` stands on its own command or is
 * exported before it, or the tables list it as a read or a review submission.
 *
 * @packageDocumentation
 */

type Segments = readonly (readonly ShellWord[])[];

/** Where a run of segments stands: how deep it is nested, and what reaches it from outside. */
interface Level {
  readonly depth: number;
  readonly exported: boolean;
  /** Whether a command substitution captures what the commands print. */
  readonly captured: boolean;
  readonly reading: LineReading;
}

function passes(command: CommandWord, { captured, reading }: Level): boolean {
  const args = command.args.map((word) => word.text);
  if (args[0] === 'api' && args[1] !== '--help') {
    return isApiReadOrReview(command.args.slice(1), reading);
  }
  // Bare `gh` prints its help, but with words added by `xargs` it is any command.
  return args.length === 0 ? !command.appendsArgs : isListedRead(args, captured);
}

/** Whether a command nested in the segment is such a write: a substitution's body, or a script a shell is given. */
function nestedWrites(words: readonly ShellWord[], command: CommandWord, level: Level): boolean {
  if (level.depth >= MAX_NESTED_SCAN_DEPTH) {
    return false;
  }
  const depth = level.depth + 1;
  const bodies = words.flatMap((word) => word.nested);
  const scripts = interpreterScriptWords(words).map((word) => word.text);
  // A substitution runs before the assignments on its command take effect; a script runs after.
  return (
    bodies.some((body) => levelWrites(segmentCommand(body), { ...level, depth, captured: true })) ||
    scripts.some((script) =>
      levelWrites(segmentCommand(script), { ...level, depth, exported: command.token }),
    )
  );
}

function levelWrites(segments: Segments, level: Level): boolean {
  let { exported } = level;
  for (const words of segments) {
    const command = readCommandWord(words, exported, level.reading);
    const writes = command.name === 'gh' && !command.token && !passes(command, level);
    if (writes || nestedWrites(words, command, { ...level, exported })) {
      return true;
    }
    exported = exportedAfter(command, exported, level.reading);
  }
  return false;
}

/**
 * Whether a line runs such a write. Its first reading is the line as the shell
 * reads it; a second, where there is one, is its text with the quoting blanked,
 * in which a substitution's body stands beside the commands.
 */
export function writesAsOwner(readings: readonly Segments[]): boolean {
  return readings.some((segments, index) => {
    const isText = index > 0;
    return levelWrites(segments, {
      depth: 0,
      exported: false,
      captured: isText,
      reading: isText ? 'text' : 'line',
    });
  });
}
