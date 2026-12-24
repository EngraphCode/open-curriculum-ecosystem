import { MAX_NESTED_SCAN_DEPTH } from './argv-nested.js';
import { readCommandWord, type CommandWord } from './gh-command-word.js';
import { namesWithin } from './minted-names.js';
import { basename, interpreterScripts, isCommandFlagCluster } from '../shell/interpreter-script.js';
import { segmentCommand, type ShellWord } from '../shell/shell-words.js';

/**
 * Whether a command would print the whole environment, values included. A pipe
 * whose commands keep only the names or a count, or search for a line, is
 * allowed, and so is a command that names the variable it reads.
 *
 * Refused although it prints nothing: an arm of a `case` whose pattern is such
 * a command's name (`env)`), on a line of its own or after another arm, and an
 * assignment from such a command (`snapshot=$(env)`).
 *
 * @packageDocumentation
 */

type Segments = readonly (readonly ShellWord[])[];

/** `env`'s options that print something else, or an environment the command itself gives. */
const PRINTS_ANOTHER_THING = /^(?:-|-i|--ignore-environment|--help|--version)$/u;
/** The options of `declare` that print functions. */
const FUNCTIONS = /^-[a-zA-Z]*[fF]/u;

const areOptions = (args: readonly string[]): boolean => args.every((arg) => arg.startsWith('-'));

/** What each command prints the whole environment for, by the words after it. */
const PRINTERS: ReadonlyMap<string, (args: readonly string[]) => boolean> = new Map([
  // `env` is named only where it runs no other command.
  ['env', (args) => args.length === 0],
  ['printenv', areOptions],
  ['set', (args) => args.length === 0],
  ['export', (args) => args.every((arg) => arg === '-p')],
  ['declare', (args) => areOptions(args) && !args.some((arg) => FUNCTIONS.test(arg))],
  ['typeset', (args) => areOptions(args) && !args.some((arg) => FUNCTIONS.test(arg))],
]);

const RUNS_CODE = /^(?:node|bun|deno|python[\d.]*)$/u;
/** The environment as a whole in code: the object, a copy of it, or its entries, with no member of it read. */
const WHOLE = [
  String.raw`(?:(?:JSON\.stringify|json\.dumps|dict|str|Object\.entries)\s*\(\s*){0,2}`,
  String.raw`(?:\{\s*\.\.\.)?(?:process\.env|os\.environ(?:\.(?:items|copy)\(\))?)`,
  String.raw`\s*(?:$|[,;)}](?!\s*\.))`,
].join('');
const PRINTS_IN_CODE = new RegExp(
  String.raw`\b(?:console\.\w+|p?print|write)\s*\(\s*${WHOLE}`,
  'u',
);
/** Code whose value is the whole environment, and the options that print a value. */
const EVALUATES = new RegExp(String.raw`^\s*\(?${WHOLE}`, 'u');
const PRINTS_VALUE = /^(?:-pe?|--print)$/u;

const SEARCHERS: ReadonlySet<string> = new Set('grep egrep fgrep rg'.split(' '));
/** The options with which a search prints a count, a file's name or nothing. */
const PRINTS_NO_LINE = /^(?:-[^-ABCefgmrt]*[clq]|--(?:count|files-with-matches|quiet|silent)$)/u;
/** What makes a search print the lines it is not asked for, or every line: `-v`, an empty pattern, the pattern `.`. */
const KEEPS_LINES = /^(?:-[^-ABCefgmrt]*v|--invert-match$|-[^-ABCefgmrt]*e\.$|(?:--regexp=)?\.?$)/u;
/** The arguments, blanks left out, with which a command keeps the name before each `=`. */
const KEEPS_NAMES: ReadonlyMap<string, RegExp> = new Map([
  ['cut', /^(?:-d=-f1|-f1-d=)$/u],
  ['sed', /^(?:-[Een])*s(.)=\.\*\$?\1[^&\\]*$/u],
  ['awk', /^-F=\{print\$?1\}$/u],
]);

function commandOf(words: readonly ShellWord[]): CommandWord {
  return readCommandWord(words, { exported: false, names: namesWithin(null), reading: 'line' });
}

/** Whether a search leaves out the lines it is not asked for. */
function narrows(args: readonly ShellWord[]): boolean {
  return (
    args.some(({ text }) => PRINTS_NO_LINE.test(text)) ||
    !args.some(({ text }) => KEEPS_LINES.test(text))
  );
}

/** Whether a command of a pipe keeps the values from what follows it. */
function filters(words: readonly ShellWord[]): boolean {
  const { name, args } = commandOf(words);
  if (SEARCHERS.has(name)) {
    return narrows(args);
  }
  const given = args.map((word) => word.text.replaceAll(/\s/gu, '')).join('');
  return name === 'wc' || KEEPS_NAMES.get(name)?.test(given) === true;
}

/** How many commands of one pipe are read. */
const MAX_PIPE = 8;

/** Whether a command of the pipe that starts at `from` filters what the command there prints, before any `tee` writes it out. */
function isFiltered(segments: Segments, from: number): boolean {
  for (let at = from; at < from + MAX_PIPE && segments[at]?.at(-1)?.piped === true; at += 1) {
    const next = segments[at + 1] ?? [];
    if (filters(next) || commandOf(next).name === 'tee') {
      return filters(next);
    }
  }
  return false;
}

function printsByName({ name, args, appendsArgs }: CommandWord): boolean {
  return !appendsArgs && PRINTERS.get(name)?.(args.map((word) => word.text)) === true;
}

function printsInCode({ name, args }: CommandWord): boolean {
  return (
    RUNS_CODE.test(name) &&
    args.some(({ text }, index) => {
      const option = args[index - 1]?.text ?? '';
      return PRINTS_IN_CODE.test(text) || (PRINTS_VALUE.test(option) && EVALUATES.test(text));
    })
  );
}

/** Whether `env`, by an option of its own, prints something else; a command before it (`sudo -i env`) has its own options. */
function printsAnotherThing(words: readonly ShellWord[]): boolean {
  const own = words.slice(words.findIndex((word) => basename(word.text) === 'env'));
  return own.some((word) => PRINTS_ANOTHER_THING.test(word.text));
}

/** Whether one simple command prints the environment by itself. */
function printsItself(words: readonly ShellWord[]): boolean {
  const command = commandOf(words);
  if (command.name === 'env' && printsAnotherThing(words)) {
    return false;
  }
  return printsByName(command) || printsInCode(command);
}

const SHELLS: ReadonlySet<string> = new Set('sh bash zsh dash ksh'.split(' '));

/** The scripts the segment's own command runs: a shell's first operand after `-c`, and what `eval` and `ssh` are given. */
function scriptsRun(words: readonly ShellWord[]): readonly string[] {
  const { name, args } = commandOf(words);
  if (SHELLS.has(name)) {
    const flag = args.findIndex(({ text }) => isCommandFlagCluster(text));
    const script = args.slice(flag + 1).find(({ text }) => !/^[-+]/u.test(text));
    return flag === -1 || script === undefined ? [] : [script.text];
  }
  return name === 'eval' || name === 'ssh'
    ? interpreterScripts([{ text: name, nested: [] }, ...args]).map(({ text }) => text)
    : [];
}

/** Whether the segment holds the values of an array (`names=(env set)`), which the shell does not run. */
function areArrayValues(segments: Segments, index: number): boolean {
  return /^\w+\+?=$/u.test(segments[index - 1]?.at(-1)?.text ?? '');
}

/** Whether a line's commands, or those nested in them, print the whole environment. */
export function printsEnvironment(segments: Segments, depth = 0): boolean {
  const runs = (body: string): boolean =>
    depth < MAX_NESTED_SCAN_DEPTH && printsEnvironment(segmentCommand(body), depth + 1);
  return segments.some(
    (words, index) =>
      words.some((word) => word.nested.some(runs)) ||
      ((printsItself(words) || scriptsRun(words).some(runs)) &&
        !areArrayValues(segments, index) &&
        !isFiltered(segments, index)),
  );
}
