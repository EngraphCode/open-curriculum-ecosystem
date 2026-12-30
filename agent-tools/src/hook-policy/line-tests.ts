import { someCommand, type SegmentTest } from './argv-nested.js';
import type { CommandReading } from './command-reading.js';
import { printsEnvFile } from './env-file-print.js';
import { printsEnvironment } from './environment-print.js';
import { writesToClosed } from './gh-closed-write.js';
import { writesAsOwner } from './gh-owner-write.js';
import { hooksCannotRun } from './hooks-cannot-run.js';
import { changesHooksPath } from './hooks-path-change.js';
import { switchesPrimaryBranch, type CommandPlace } from './primary-branch-switch.js';
import { pushesEmptySource, pushesVariableDeletion } from './push-refspec-expansion.js';
import type { BlockedPatternEntry } from './types.js';
import { waitsWithoutEnd } from './unbounded-wait.js';
import type { ShellWord } from '../shell/shell-words.js';

/**
 * The match kinds that judge what a command line would do, and do not read the
 * entry's pattern, which is a label or a plain spelling for an older build.
 *
 * @packageDocumentation
 */

/** Judges one command line, run in `place`. */
type LineTest = (reading: CommandReading, place: CommandPlace | undefined) => boolean;

/** Whether some command of the line, read by itself, passes the test. */
function carries(test: SegmentTest): LineTest {
  return (reading) => reading.commands().some(({ segments }) => someCommand(segments, test));
}

/** Whether the line's commands, read together, pass the test. */
function carriesTogether(test: (segments: readonly (readonly ShellWord[])[]) => boolean): LineTest {
  return (reading) => reading.commands().some(({ segments }) => test(segments));
}

/** Each such kind, with its test. */
export const LINE_TESTS: ReadonlyMap<BlockedPatternEntry['match'], LineTest> = new Map<
  BlockedPatternEntry['match'],
  LineTest
>([
  ['env-file-print', carries(printsEnvFile)],
  ['hooks-path-change', carries(changesHooksPath)],
  ['push-empty-source', carriesTogether(pushesEmptySource)],
  ['push-variable-deletion', carriesTogether(pushesVariableDeletion)],
  [
    'environment-print',
    // Not the line's text as commands: there a word such as `set` in prose is one.
    (reading) =>
      reading
        .commands()
        .some((read) => read.reading === 'line' && printsEnvironment(read.segments)),
  ],
  ['primary-branch-switch', switchesPrimaryBranch],
  ['gh-owner-write', (reading) => writesAsOwner(reading.commands())],
  ['gh-closed-write', writesToClosed],
  ['hooks-cannot-run', hooksCannotRun],
  [
    'unbounded-wait',
    // Not the line's text as commands: there a quoted script loses the time limit set round it.
    (reading) =>
      reading.commands().some((read) => read.reading === 'line' && waitsWithoutEnd(read.segments)),
  ],
]);
