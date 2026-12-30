import type { OptionSpec } from './argv-option-spec.js';
import { receivedWords } from './received-words.js';
import { basename } from '../shell/interpreter-script.js';
import type { ShellWord } from '../shell/shell-words.js';

/**
 * Option resolution for the argument-aware Bash-guard matcher: how one
 * invocation word, or one pattern word, maps to the canonical option names
 * in a command's table.
 *
 * @packageDocumentation
 */

/**
 * Resolve a long option name the way git's parse-options does: an exact name
 * wins; otherwise a prefix that names exactly one option wins; a prefix that
 * names several is ambiguous and resolves to nothing, as git refuses the
 * command. Short-only options have no long spelling and never resolve here.
 * A `--no-<name>` spelling resolves only when the table lists it.
 */
function resolveLongOption(name: string, table: readonly OptionSpec[]): OptionSpec | null {
  const longOptions = table.filter((spec) => spec.shortOnly !== true);
  const exact = longOptions.find((spec) => spec.name === name);
  if (exact !== undefined) {
    return exact;
  }
  const candidates = longOptions.filter((spec) => spec.name.startsWith(name));
  return candidates.length === 1 ? (candidates[0] ?? null) : null;
}

/** The canonical option names one spelling stands for. */
function namesOf(spec: OptionSpec): readonly string[] {
  return spec.implies ?? [spec.name];
}

/** What is collected of an invocation's options while its words are read. */
interface Collected {
  readonly present: Set<string>;
  readonly values: Map<string, string>;
}

/** Record an option as present, cancelling the options it overrides (last on the line wins). */
function recordPresent(spec: OptionSpec, { present }: Collected): void {
  for (const cancelled of spec.overrides ?? []) {
    present.delete(cancelled);
  }
  for (const canonical of namesOf(spec)) {
    present.add(canonical);
  }
}

/** Record the value that an option was given, where it takes one and there is one. */
function recordValue(spec: OptionSpec, value: string | undefined, { values }: Collected): void {
  if (spec.arg !== undefined && value !== undefined) {
    values.set(spec.name, value);
  }
}

/** Resolve one short-option letter; `null` when the table does not list it. */
function resolveShortOption(letter: string, table: readonly OptionSpec[]): OptionSpec | null {
  return table.find((spec) => spec.short?.includes(letter) === true) ?? null;
}

/** The words that follow the one being read. */
interface Rest {
  readonly words: readonly ShellWord[];
  /** The index of the first of them. */
  readonly next: number;
}

/** Parse one `--name[=value]` invocation word; returns the index of the next word to read. */
function parseLongWord(
  text: string,
  rest: Rest,
  table: readonly OptionSpec[],
  collected: Collected,
): number {
  const { words, next } = rest;
  const equals = text.indexOf('=');
  const name = equals === -1 ? text.slice(2) : text.slice(2, equals);
  const spec = resolveLongOption(name, table);
  if (spec === null) {
    return next;
  }
  recordPresent(spec, collected);
  const takesNext = spec.arg === 'required' && equals === -1;
  const attached = equals === -1 ? undefined : text.slice(equals + 1);
  recordValue(spec, takesNext ? words[next]?.text : attached, collected);
  return takesNext ? next + 1 : next;
}

/** The value of a short option: the rest of its cluster or, where that is empty, the next word. */
function shortValue(attached: string, following: ShellWord | undefined): string | undefined {
  return attached === '' ? following?.text : attached;
}

/** Parse one `-abc` cluster; returns the index of the next word to read. */
function parseShortCluster(
  text: string,
  rest: Rest,
  table: readonly OptionSpec[],
  collected: Collected,
): number {
  const { words, next } = rest;
  const letters = text.slice(1);
  for (let position = 0; position < letters.length; position += 1) {
    const spec = resolveShortOption(letters[position] ?? '', table);
    if (spec === null) {
      continue;
    }
    recordPresent(spec, collected);
    const attached = letters.slice(position + 1);
    if (spec.arg === 'required') {
      // The rest of the cluster is the value; an empty rest takes the next word.
      recordValue(spec, shortValue(attached, words[next]), collected);
      return attached === '' ? next + 1 : next;
    }
    if (spec.arg === 'optional') {
      // The rest of the cluster, if any, is the value; the next word never is.
      return next;
    }
  }
  return next;
}

/**
 * A word that begins with a dash and is not the bare `-` operand. Quoting is
 * no exemption: the shell removes the quotes before the command sees its
 * `argv`, so `rm '-rf' dir` is `rm -rf dir` to `rm`.
 */
function isOptionWord(word: ShellWord): boolean {
  return word.text.startsWith('-') && word.text !== '-';
}

/** The word that ends the options; recorded as present even at the end, where `xargs` adds the operands. */
export const END_OF_OPTIONS = '--';

/** What one invocation carries: its options by canonical name, the values given to them, and its operands as the command receives them. */
export interface InvocationArguments {
  readonly present: ReadonlySet<string>;
  /** The value of each option that takes one and was given it, by the option's own name; the last on the line wins. */
  readonly values: ReadonlyMap<string, string>;
  readonly operands: readonly string[];
}

/** The actions of `find` that run the command after them. */
const FIND_RUNS: ReadonlySet<string> = new Set(['-exec', '-execdir', '-ok', '-okdir']);

/** Whether the command that follows these words is one that `find` runs. */
export function isRunByFind(before: readonly ShellWord[]): boolean {
  const find = before.findIndex((word) => basename(word.text) === 'find');
  return find !== -1 && before.slice(find).some((word) => FIND_RUNS.has(word.text));
}

/**
 * The words up to the end of a command that `find -exec` runs: a word `;`, or the `+` that follows
 * `{}`. To any other command each of these is an operand like the rest.
 */
function wordsUntilFindEnds(words: readonly ShellWord[]): readonly ShellWord[] {
  const end = words.findIndex(
    ({ text }, index) => text === ';' || (text === '+' && words[index - 1]?.text === '{}'),
  );
  return end === -1 ? words : words.slice(0, end);
}

/**
 * Walk the words after the command (or subcommand) and collect the canonical
 * names of the options present and the operands, consuming option values so
 * they are read as neither. Options may appear in any position; `--` ends
 * option parsing, and every word after it is an operand. A redirection and its
 * target are the shell's, and are read as neither; where `find -exec` runs the
 * command, what follows its end is find's.
 */
export function collectInvocationArguments(
  given: readonly ShellWord[],
  table: readonly OptionSpec[],
  runByFind: boolean,
): InvocationArguments {
  const received = receivedWords(given);
  const words = runByFind ? wordsUntilFindEnds(received) : received;
  const present = new Set<string>();
  const collected: Collected = { present, values: new Map() };
  const operands: ShellWord[] = [];
  let index = 0;
  while (index < words.length) {
    const word = words[index];
    index += 1;
    if (word === undefined) {
      continue;
    }
    if (!isOptionWord(word)) {
      operands.push(word);
      continue;
    }
    if (word.text === END_OF_OPTIONS) {
      operands.push(...words.slice(index));
      present.add(END_OF_OPTIONS);
      break;
    }
    index = word.text.startsWith('--')
      ? parseLongWord(word.text, { words, next: index }, table, collected)
      : parseShortCluster(word.text, { words, next: index }, table, collected);
  }
  return { ...collected, operands: operands.map((word) => word.text) };
}

function resolveShortLetters(
  letters: string,
  table: readonly OptionSpec[],
): readonly string[] | null {
  const names: string[] = [];
  for (const letter of letters) {
    const spec = resolveShortOption(letter, table);
    if (spec === null) {
      return null;
    }
    names.push(...namesOf(spec));
  }
  return names;
}

/**
 * Resolve one PATTERN word (`--hard`, `-rf`) to the canonical option names it
 * requires; `null` when any part of it is unknown to the table, so a pattern
 * that would match nothing is refused rather than left as a dead entry.
 */
export function resolvePatternWord(
  word: string,
  table: readonly OptionSpec[],
): readonly string[] | null {
  if (word.startsWith('--')) {
    const spec = resolveLongOption(word.slice(2), table);
    return spec === null ? null : namesOf(spec);
  }
  if (word.startsWith('-') && word.length > 1) {
    return resolveShortLetters(word.slice(1), table);
  }
  return null;
}
