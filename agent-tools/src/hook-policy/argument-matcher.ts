import type { OptionSpec } from './argv-option-spec.js';
import { someCommand, type SegmentTest } from './argv-nested.js';
import {
  collectInvocationArguments,
  isRunByFind,
  type InvocationArguments,
} from './argv-options.js';
import {
  findCommandTable,
  findSubcommandTable,
  meetsOperand,
  parseArgvPattern,
  sameWords,
  type ArgvPatternSpec,
} from './argv-pattern.js';
import { readGitGlobalOptions } from './git-global-reading.js';
import type { LineReading } from './minted-names.js';
import { receivedWords } from './received-words.js';
import { basename } from '../shell/interpreter-script.js';
import { segmentCommand, type ShellWord } from '../shell/shell-words.js';

export { parseArgvPattern } from './argv-pattern.js';

/**
 * The argument-aware matcher for the Bash guard (`match: 'argv'`).
 *
 * A string fingerprint cannot close the spelling space of a destructive
 * invocation: git resolves any unique prefix of a long option (`--h` is
 * `--hard`), accepts mode flags in any position (`git reset HEAD~1 --hard`),
 * and `rm` takes its short flags split, clustered, capitalised, or spelt
 * long (`-r -f`, `-Rf`, `-rvf`, `--recursive --force`). PR #100's review
 * rounds enumerated those spellings one by one and the list never closed.
 * This matcher reads the invocation the way the command's own parser does
 * and matches on the PARSED options, so one policy entry (`git reset --hard`,
 * `rm -rf`) names the mode rather than a spelling of it.
 *
 * The matcher is precise where the token-subsequence mode is broad: an
 * operand after `--` is never an option, options belong to the command in
 * their own shell segment, an option a later one overrides is gone
 * (`git add --all --no-all`), a forced removal stays forced whatever
 * interactive option follows, since a pipe can answer the prompt, and
 * words are read as the command receives them
 * (quotes removed, so `rm '-rf'` is a forced removal and `"rm -rf"` is one
 * word that invokes nothing). It sees a command substitution's body,
 * unquoted or double-quoted, and the script a shell interpreter is given
 * (`-c` on the sh-like shells; quoted, escaped or ANSI-C quoted) as nested
 * commands, two levels deep. It does not resolve a git alias: a git
 * invocation whose `-c` or `--config-env` sets an `alias.`, `include.` or
 * `includeIf.` key is refused, whatever it names. It does not expand
 * variables or tildes, resolve shell aliases, shell functions or git aliases
 * set in a config file, read git configuration given by environment variable,
 * or know another command with the same effect (`find -delete`, a scripting
 * language, `rimraf`). Text a shell in the line may run is the guard's own
 * second reading (`given-text.ts`).
 * The guard's promise is PDR-044 innate immunity — fast, broad accident
 * prevention — not resistance to a bypass sought on purpose; and because
 * a hook timeout refuses the call, matching is linear in the
 * command line so its cost is never driven by the input it judges. The
 * broad modes remain available beside it; which entries move onto this one
 * is the policy's decision, taken entry by entry.
 *
 * @packageDocumentation
 */

// ---------------------------------------------------------------------------
// Locating the invocation
// ---------------------------------------------------------------------------

interface LocatedOptions {
  readonly options: readonly OptionSpec[];
  readonly argumentsStart: number;
}

/** Each reading of an invocation, or `refused` when the guard refuses it unread. */
type Located = readonly LocatedOptions[] | 'refused';

/**
 * How many readings of one git invocation are read. Each reads the rest of the
 * segment, so a bound keeps the cost linear; past it the invocation is refused.
 */
const MAX_GIT_READINGS = 8;

/**
 * From a word whose basename is the spec's command, find the option table that governs the
 * invocation: `rm`'s own; for `git`, the subcommand's, once per reading naming the spec's.
 */
function locateOptions(
  words: readonly ShellWord[],
  commandIndex: number,
  spec: InvocationName,
): Located {
  const table = findCommandTable(spec.command);
  const sub = table === undefined ? undefined : findSubcommandTable(table, spec.subcommand);
  if (sub === undefined) {
    return [];
  }
  if (spec.subcommand.length === 0) {
    return [{ options: sub.options, argumentsStart: commandIndex + 1 }];
  }
  const { subcommands, setsAlias } = readGitGlobalOptions(words, commandIndex + 1);
  const readings = subcommands
    .filter((index) =>
      sameWords(
        words.slice(index, index + spec.subcommand.length).map((word) => word.text),
        spec.subcommand,
      ),
    )
    .map((index) => ({ options: sub.options, argumentsStart: index + spec.subcommand.length }));
  return setsAlias || readings.length > MAX_GIT_READINGS ? 'refused' : readings;
}

// ---------------------------------------------------------------------------
// Matching
// ---------------------------------------------------------------------------

/**
 * How many words naming the command are tried as the invocation per segment.
 * A wrapper's operand can shadow the real invocation (`xargs -a rm -- rm -rf`),
 * so the first word is not always it; a bound keeps the cost linear in the
 * segment, since the hook's timeout refuses the call. A segment with a word past
 * the bound that names the command is refused, the closed side.
 */
const MAX_COMMAND_WORDS = 8;

/** Judges what one invocation carries. */
type ArgumentsTest = (given: InvocationArguments) => boolean;

/** The command and subcommand of an invocation to look for. */
type InvocationName = Pick<ArgvPatternSpec, 'command' | 'subcommand'>;

/** Whether an invocation carries every option and operand that the pattern names. */
function carriesNamed({ required, operands: named = [] }: ArgvPatternSpec): ArgumentsTest {
  return ({ present, operands }) =>
    required.every((name) => present.has(name)) &&
    operands.length >= named.length &&
    named.every((wanted) => operands.some((given) => meetsOperand(wanted, given)));
}

function invocationMatches(
  words: readonly ShellWord[],
  index: number,
  spec: InvocationName,
  test: ArgumentsTest,
): boolean {
  const located = locateOptions(words, index, spec);
  if (located === 'refused') {
    return true;
  }
  const runByFind = isRunByFind(words.slice(0, index));
  return located.some(({ options, argumentsStart }) =>
    test(collectInvocationArguments(words.slice(argumentsStart), options, runByFind)),
  );
}

/**
 * Whether the word before `index` is a command whose next word is its own
 * subcommand (`git rm`), so the candidate at `index` invokes that command,
 * not the one it is named after. A word the command has no table for is read
 * as a command of its own (`sudo -u git git restore`).
 */
function isSubcommandOf(words: readonly ShellWord[], index: number): boolean {
  const previous = index > 0 ? findCommandTable(basename(words[index - 1]?.text ?? '')) : undefined;
  return previous?.subcommands.some((table) => table.words[0] === words[index]?.text) ?? false;
}

/**
 * Whether the segment invokes the spec's command with arguments that pass the test,
 * reading from any of the first few words whose basename is the command
 * (after `sudo`, `xargs`, `find -exec`, …) and is not another known
 * command's subcommand. A later twin of the command name that is really an
 * operand (`rm -- rm -rf x` deletes three files) can over-match; PDR-044
 * licenses that cost, and it is the deny direction.
 */
function invocationInSegment(
  words: readonly ShellWord[],
  spec: InvocationName,
  test: ArgumentsTest,
): boolean {
  let tried = 0;
  for (const [index, word] of words.entries()) {
    if (basename(word.text) !== spec.command || isSubcommandOf(words, index)) {
      continue;
    }
    if (tried >= MAX_COMMAND_WORDS || invocationMatches(words, index, spec, test)) {
      return true;
    }
    tried += 1;
  }
  return false;
}

/**
 * The test an `argv`-mode pattern makes of one simple command, for each reading of the line; `null`
 * for a pattern that the option tables of this build cannot parse, whose words the guard then matches
 * instead. A redirection and its target are the shell's wherever they stand, so they are taken out
 * before anything is read. In the line's text the quoting is blanked, so a `>` there may be quoted
 * text and the word after it the command: there the command is looked for with them in place as well.
 */
export function invocationTest(pattern: string): Readonly<Record<LineReading, SegmentTest>> | null {
  const spec = parseArgvPattern(pattern);
  if (spec === null) {
    return null;
  }
  const test = carriesNamed(spec);
  const line = invocationMeeting(spec.command, spec.subcommand, test);
  return { line, text: (words) => line(words) || invocationInSegment(words, spec, test) };
}

/** The test that one simple command invokes this command and subcommand with arguments that pass `test`. */
export function invocationMeeting(
  command: string,
  subcommand: readonly string[],
  test: ArgumentsTest,
): SegmentTest {
  return (words) => invocationInSegment(receivedWords(words), { command, subcommand }, test);
}

/**
 * Decide whether a Bash command line carries an invocation matching an
 * `argv`-mode pattern: some shell segment invokes the pattern's command (by
 * basename, in any position — after `sudo`, `xargs`, `find -exec`) with the
 * pattern's subcommand and every one of its required options present under
 * any accepted spelling; a command substitution's body, and a script handed
 * to a shell interpreter, are read as nested commands two levels deep. This
 * reading finds nothing for a pattern that does not parse; the guard matches
 * such an entry by its words (`blocked-patterns.ts`).
 */
export function matchesArgvPattern(pattern: string, command: string): boolean {
  const test = invocationTest(pattern);
  return test !== null && someCommand(segmentCommand(command), test.line);
}
