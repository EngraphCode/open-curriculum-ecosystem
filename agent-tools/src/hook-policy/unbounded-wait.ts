import { MAX_NESTED_SCAN_DEPTH } from './argv-nested.js';
import { commandOf } from './command-reading.js';
import { basename, interpreterScriptWords } from '../shell/interpreter-script.js';
import { segmentCommand, type ShellWord } from '../shell/shell-words.js';

/**
 * Whether a command line would wait with no end: a loop on `sleep` that neither
 * a count nor a clock stops, `watch`, or a `tail` that follows. What `timeout`
 * runs has an end, and so has a loop over a list or over the lines that `read`
 * takes.
 *
 * Not seen: a loop in a script file, or in a here-document that a shell reads.
 *
 * @packageDocumentation
 */

type Words = readonly ShellWord[];

/** One loop of the line, with the commands of its condition and of its body, those of the loops in it included. */
interface Loop {
  readonly head: Words[];
  readonly body: Words[];
  inBody: boolean;
}

const OPENS_LOOP: ReadonlySet<string> = new Set('while until for select'.split(' '));
/** The words that can stand before a loop's own word in one segment, or that open, turn or close a loop. */
const LEADS: ReadonlySet<string> = new Set([
  ...OPENS_LOOP,
  ...'do done if then elif else fi { } ! time'.split(' '),
]);

const COMPARES = /(?:^|\s)-(?:lt|le|gt|ge|eq|ne)\s|[<>]|[!=]=/u;
/** The clock, as a shell reads it. */
const READS_CLOCK = /\b(?:SECONDS|EPOCHSECONDS)\b|\bdate \+%s\b/u;
/** The ways in which a loop moves a variable on, or gives it the time. */
const MOVES_ON: readonly RegExp[] = [
  /\b([A-Za-z_]\w*)=\$\(\(\s*\$?\{?\1\b\}?\s*[-+]/gu,
  /\b([A-Za-z_]\w*)=["'`]?(?:\$\()?\s*(?:expr|date \+%s)\b/gu,
  /\b([A-Za-z_]\w*)(?:\+\+| ?[-+]=|--(?![\w-]))/gu,
  /(?:^|\(\()\s*(?:\+\+|--)([A-Za-z_]\w*)/gu,
];
const LEAVES: ReadonlySet<string> = new Set('break exit return'.split(' '));

const FOLLOWS = /^(?:-[^-fF]*[fF]|--follow(?:=|$)|--retry$)/u;
const TIMERS: ReadonlySet<string> = new Set(['timeout', 'gtimeout']);

const textOf = (words: Words): string => words.map((word) => word.text).join(' ');

/** Whether `timeout` runs the segment's command; with a limit of nought it sets none. */
function isTimed(words: Words): boolean {
  const { before } = commandOf(words);
  const timer = before.findIndex((word) => TIMERS.has(basename(word.text)));
  return timer !== -1 && !before.slice(timer).some((word) => /^0+[smhd]?$/u.test(word.text));
}

/** Follow the loop words that a segment begins with. */
function followLoops(words: Words, open: Loop[], all: Loop[]): void {
  const end = words.findIndex((word) => !LEADS.has(word.text));
  for (const { text } of end === -1 ? words : words.slice(0, end)) {
    if (text === 'done') {
      open.pop();
    } else if (text === 'do') {
      open.slice(-1).forEach((loop) => (loop.inBody = true));
    } else if (OPENS_LOOP.has(text)) {
      const loop: Loop = { head: [], body: [], inBody: false };
      open.push(loop);
      all.push(loop);
    }
  }
}

/** The loops of a line, each with its commands. */
function loopsOf(segments: readonly Words[]): readonly Loop[] {
  const open: Loop[] = [];
  const all: Loop[] = [];
  for (const words of segments) {
    followLoops(words, open, all);
    for (const loop of open) {
      (loop.inBody ? loop.body : loop.head).push(words);
    }
  }
  return all;
}

/** Whether the loop goes round until something happens, and not over a list, a count or the lines of its input. */
function waitsForAnEvent({ head: [first = [], ...others] }: Loop): boolean {
  const opener = first.findLast((word) => OPENS_LOOP.has(word.text))?.text;
  if (opener === 'for') {
    // The parentheses of `for ((;;))` end the segment, and hold no command.
    return first.at(-1)?.text === 'for' && others.length === 0;
  }
  return opener !== 'select' && commandOf(first).name !== 'read';
}

/** Whether a count or a clock ends the loop. */
function hasBound({ head, body }: Loop): boolean {
  const counted = new Set(
    [...head, ...body].flatMap((words) =>
      MOVES_ON.flatMap((form) => Array.from(textOf(words).matchAll(form), ([, name]) => name)),
    ),
  );
  const isBound = (words: Words): boolean => {
    const text = textOf(words);
    const names = text.match(/[A-Za-z_]\w*/gu) ?? [];
    return (
      COMPARES.test(text) && (READS_CLOCK.test(text) || names.some((name) => counted.has(name)))
    );
  };
  const leaves = body.some((words) => LEAVES.has(commandOf(words).name));
  return head.some(isBound) || (leaves && body.some(isBound));
}

function isEndlessLoop(loop: Loop): boolean {
  const sleeps = [...loop.head, ...loop.body].some((words) => commandOf(words).name === 'sleep');
  return sleeps && waitsForAnEvent(loop) && !hasBound(loop);
}

/** Whether one command follows something for ever by itself. */
function followsForEver(words: Words): boolean {
  const { name, args } = commandOf(words);
  const follows = name === 'tail' && args.some((word) => FOLLOWS.test(word.text));
  return (name === 'watch' || follows) && !isTimed(words);
}

/** Whether a line's commands, or those nested in them, wait with no end. */
export function waitsWithoutEnd(segments: readonly Words[], depth = 0): boolean {
  const runs = (body: string): boolean =>
    depth < MAX_NESTED_SCAN_DEPTH && waitsWithoutEnd(segmentCommand(body), depth + 1);
  return (
    loopsOf(segments).some(isEndlessLoop) ||
    segments.some(
      (words) =>
        followsForEver(words) ||
        words.some((word) => word.nested.some(runs)) ||
        (!isTimed(words) && interpreterScriptWords(words).some((word) => runs(word.text))),
    )
  );
}
