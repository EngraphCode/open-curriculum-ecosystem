import type { PlacedCommand } from './command-place.js';

/**
 * Where the output of a command goes on its line: along a pipe, out of a loop, a
 * group or a sub-shell into the pipe after it, into the command whose
 * substitution it is, or into a variable that a later command names.
 *
 * @packageDocumentation
 */

/** The words before a command that open a loop, or a loop or a group, past those that only lead to it. */
const OPENS_LOOP = /^(?:(?:if|then|elif|else|do|!) )*(?:for|while|until|select) /u;
const OPENS = /^(?:(?:if|then|elif|else|do|!) )*(?:for|while|until|select|\{)(?: |$)/u;
const CLOSES = /^(?:done|\})$/u;

type Line = readonly PlacedCommand[];

function opens({ words }: PlacedCommand, what = OPENS): boolean {
  return what.test(
    words
      .slice(0, 5)
      .map(({ text }) => text)
      .join(' '),
  );
}

function isPiped(command: PlacedCommand | undefined): boolean {
  return command?.words.at(-1)?.piped === true;
}

/** The ends of the loops and groups that stand open after the command at `at`, the innermost first. */
function endsAfter(line: Line, at: number): readonly number[] {
  const ends: number[] = [];
  let open = 0;
  for (const [index, command] of line.entries()) {
    if (index <= at) {
      continue;
    }
    if (opens(command)) {
      open += 1;
    } else if (CLOSES.test(command.words[0]?.text ?? '')) {
      if (open === 0) {
        ends.push(index);
      }
      open = Math.max(0, open - 1);
    }
  }
  return ends;
}

/** The commands of the loop that begins with a command; none where no loop does. */
export function loopFrom(line: Line, start: PlacedCommand): Line {
  if (!opens(start, OPENS_LOOP)) {
    return [];
  }
  const beside = line.filter(({ within }) => within === start.within);
  const at = beside.indexOf(start);
  return beside.slice(at + 1, (endsAfter(beside, at)[0] ?? beside.length) + 1);
}

/** The command that receives the output of the one at `at`; `undefined` where it is only printed. */
function receiverOf(line: Line, at: number): PlacedCommand | undefined {
  const shell = line[at]?.words[0]?.subshell;
  const inShell = line.map(({ words }) => shell !== undefined && words[0]?.subshell === shell);
  const reader = line[inShell.indexOf(true) - 1];
  const ends = [at, ...endsAfter(line, at), inShell.lastIndexOf(true)];
  const piped = ends.find((index) => isPiped(line[index]));
  if (piped !== undefined) {
    return line[piped + 1];
  }
  return reader?.words.at(-1)?.text === '<' ? reader : line[at]?.within;
}

/** Whether a command names a variable that another fills with a substitution. */
function readsFrom({ words }: PlacedCommand, filled: PlacedCommand): boolean {
  const variables = filled.words.flatMap(({ text, nested }) =>
    nested.length === 0 ? [] : (/^(\w+)\+?=/u.exec(text)?.[1] ?? []),
  );
  return variables.some((name) => words.some(({ text }) => namesVariable(text, name)));
}

/** Whether a text holds a variable, `$name` or `${name…}`. */
export function namesVariable(text: string, name: string): boolean {
  return [...text.matchAll(/\$\{?(\w+)/gu)].some(([, found]) => found === name);
}

/**
 * A test of whether the output of a command goes to one that `takes` accepts,
 * itself included. A loop takes what its first or its last command receives.
 */
export function outputGoesTo(
  line: Line,
  takes: (command: PlacedCommand) => boolean,
): (command: PlacedCommand) => boolean {
  const loops = line.map((start) => loopFrom(line, start)).filter((loop) => loop.some(takes));
  const known = new Map<PlacedCommand, boolean>();
  const goes = (command: PlacedCommand): boolean => {
    const answer = known.get(command);
    if (answer !== undefined) {
      return answer;
    }
    known.set(command, false);
    const beside = line.filter(({ within }) => within === command.within);
    const receiver = receiverOf(beside, beside.indexOf(command));
    const found =
      takes(command) ||
      loops.some((loop) => loop.at(-1) === command) ||
      loopFrom(line, command).some(takes) ||
      (receiver !== undefined && goes(receiver)) ||
      line
        .slice(line.indexOf(command) + 1)
        .some((later) => readsFrom(later, command) && goes(later));
    known.set(command, found);
    return found;
  };
  return goes;
}
