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

/** One command of the line, with all that is asked of it worked out once. */
interface Command {
  readonly words: Words;
  readonly name: string;
  /** The names that it speaks of. */
  readonly names: readonly string[];
  /** The variables that it moves on, or gives the time. */
  readonly moved: readonly string[];
  readonly compares: boolean;
  readonly readsClock: boolean;
  /** Whether it is arithmetic that counts down, and so is false at nought. */
  readonly countsDown: boolean;
}

/** One loop of the line, with the commands of its condition and of its body, those of the loops in it included. */
interface Loop {
  readonly head: Command[];
  readonly body: Command[];
  inBody: boolean;
}

/** An `if` or a group in braces that is open, and whether a bound decides if its commands run. */
interface Block {
  bounded: boolean;
  inTest: boolean;
}

/**
 * Where the reading of a loop's body stands. The segments do not say which
 * operator parts them, so a bound counts for what follows it until a command
 * that only says something is followed by one that does not, or until a `sleep`.
 */
interface Place {
  readonly blocks: Block[];
  near: boolean;
  said: boolean;
}

/** No real command has so many loops in one another: past it, a line is refused unread. */
const MAX_OPEN_LOOPS = 50;

const OPENS_LOOP: ReadonlySet<string> = new Set('while until for select'.split(' '));
/** The words that can stand before a loop's own word in one segment, or that open, turn or close a loop. */
const LEADS: ReadonlySet<string> = new Set([
  ...OPENS_LOOP,
  ...'do done if then elif else fi { } ! time'.split(' '),
]);

const COMPARES = /(?:^|\s)-(?:lt|le|gt|ge|eq|ne)\s|[!=]=/u;
/** What compares only in a test or in arithmetic: elsewhere it redirects or assigns. */
const COMPARES_IN_TEST = /[<>]|\s=\s/u;
const TESTS: ReadonlySet<string> = new Set('[ [[ test'.split(' '));
/** `date` with a format; not with an option's value, as in `date -r <file>`, which gives another time. */
const DATE = String.raw`date(?:\s+-[^\s)]+)*\s+["'\\]*\+`;
/** The clock, as a shell reads it. */
const READS_CLOCK = new RegExp(String.raw`\b(?:(?:SECONDS|EPOCHSECONDS)\b|${DATE})`, 'u');
/** The ways in which a loop moves a variable on, or gives it the time. */
const MOVES_ON: readonly RegExp[] = [
  /\b([A-Za-z_]\w*)=\$\(\(\s*\$?\{?\1\b\}?\s*[-+]/gu,
  /\b([A-Za-z_]\w*)=\$\(\(\s*\d+\s*\+\s*\$?\{?\1\b/gu,
  /\b([A-Za-z_]\w*) ?= ?\1 ?[-+]/gu,
  new RegExp(String.raw`\b([A-Za-z_]\w*)=["'\x60]?(?:\$\()?\s*(?:expr\b|${DATE})`, 'gu'),
  /\b([A-Za-z_]\w*)(?:\+\+| ?[-+]=|--(?![\w-]))/gu,
  /(?:^|\(\()\s*(?:\+\+|--)([A-Za-z_]\w*)/gu,
];
const COUNTS_DOWN = /^(?:--[A-Za-z_]\w*|[A-Za-z_]\w* ?(?:--|-= ?\d+))$/u;
const LEAVES: ReadonlySet<string> = new Set('break exit return'.split(' '));
/** Commands that say or tidy something on the way out, and that nobody waits on. */
const STEPS: ReadonlySet<string> = new Set([
  '',
  ...'echo printf date cat tail kill rm touch'.split(' '),
]);

const FOLLOWS = /^(?:-[^-fF]*[fF]|--follow(?:=|$)|--retry$)/u;
const TIMERS: ReadonlySet<string> = new Set(['timeout', 'gtimeout']);
const TIMER_TAKES_VALUE = /^(?:-[a-z]*[ks]|--kill-after|--signal)$/u;
const NO_LIMIT = /^\+?(?:0+(?:\.0*)?[smhd]?|inf(?:inity)?[smhd]?)$/iu;

/** Whether a command is arithmetic, `((…))`, which stands in two parentheses. */
function isArithmetic([first]: Words): boolean {
  return first?.subshell?.outer !== undefined;
}

function readCommandOnce(words: Words): Command {
  const text = words.map((word) => word.text).join(' ');
  const { name } = commandOf(words);
  // `&&` parts `[[ a && b ]]`, so its end tells a test too.
  const tests = isArithmetic(words) || TESTS.has(name) || words.at(-1)?.text === ']]';
  return {
    words,
    name,
    names: text.match(/[A-Za-z_]\w*/gu) ?? [],
    moved: MOVES_ON.flatMap((form) => Array.from(text.matchAll(form), ([, moved = '']) => moved)),
    compares: COMPARES.test(text) || (tests && COMPARES_IN_TEST.test(text)),
    readsClock: READS_CLOCK.test(text),
    countsDown: isArithmetic(words) && COUNTS_DOWN.test(text),
  };
}

/** Whether `timeout` runs the segment's command; with a limit of nought, or an infinite one, it sets none. */
function isTimed(words: Words): boolean {
  const { before } = commandOf(words);
  const timer = before.findIndex((word) => TIMERS.has(basename(word.text)));
  const rest = before.slice(timer + 1).map((word) => word.text);
  const limit = rest.find(
    (text, at) => !text.startsWith('-') && !TIMER_TAKES_VALUE.test(rest[at - 1] ?? ''),
  );
  return timer !== -1 && !NO_LIMIT.test(limit ?? '');
}

/** The loop and block words that a segment begins with. */
function leadsOf(words: Words): readonly string[] {
  const end = words.findIndex((word) => !LEADS.has(word.text));
  return (end === -1 ? words : words.slice(0, end)).map((word) => word.text);
}

/** Follow the loop words that a segment begins with. */
function followLoops(words: Words, open: Loop[], all: Loop[]): void {
  for (const text of leadsOf(words)) {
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

/** The loops of a line, each with its commands; `null` where too many stand in one another. */
function loopsOf(segments: readonly Words[]): readonly Loop[] | null {
  const open: Loop[] = [];
  const all: Loop[] = [];
  for (const words of segments) {
    followLoops(words, open, all);
    if (open.length > MAX_OPEN_LOOPS) {
      return null;
    }
    if (open.length > 0) {
      const command = readCommandOnce(words);
      open.forEach((loop) => (loop.inBody ? loop.body : loop.head).push(command));
    }
  }
  return all;
}

/** Whether the loop goes round until something happens, and not over a list, a count or the lines of its input. */
function waitsForAnEvent({ head: [first, ...others] }: Loop): boolean {
  const words = first?.words ?? [];
  const opener = words.findLast((word) => OPENS_LOOP.has(word.text))?.text;
  if (opener === 'for') {
    // The parentheses of `for ((;;))` end the segment, and hold no command.
    return words.at(-1)?.text === 'for' && others.length === 0;
  }
  return opener !== 'select' && commandOf(words).name !== 'read';
}

/** Follow one block word; `near` tells whether a bound stands just before it. */
function followBlock(text: string, blocks: Block[], near: boolean): void {
  if (text === 'if' || text === '{') {
    blocks.push({ bounded: text === '{' && near, inTest: text === 'if' });
  } else if (text === 'fi' || text === '}') {
    blocks.pop();
  } else if (text === 'then' || text === 'elif') {
    blocks.slice(-1).forEach((block) => (block.inTest = text === 'elif'));
  }
}

/** Whether a bound still counts after a command that is neither a bound nor a way out. */
function staysNear({ name }: Command, said: boolean): boolean {
  return STEPS.has(name) || (!said && name !== 'sleep');
}

/** Read the next command of a body: whether it leaves the loop on a bound. */
function leavesHere(command: Command, bound: boolean, place: Place): boolean {
  const { blocks } = place;
  for (const text of leadsOf(command.words).filter((lead) => lead !== '!' && lead !== 'time')) {
    followBlock(text, blocks, place.near);
    place.near = false;
  }
  if (bound) {
    place.near = true;
    place.said = false;
    blocks.slice(-1).forEach((block) => (block.bounded ||= block.inTest));
    return false;
  }
  if (LEAVES.has(command.name)) {
    return place.near || blocks.some((block) => block.bounded);
  }
  place.near &&= staysNear(command, place.said);
  place.said ||= command.name !== '' && STEPS.has(command.name);
  return false;
}

/** Whether a count or a clock ends the loop. */
function hasBound({ head, body }: Loop): boolean {
  const counted = new Set([...head, ...body].flatMap((command) => command.moved));
  const isBound = ({ compares, countsDown, readsClock, names }: Command): boolean =>
    countsDown || (compares && (readsClock || names.some((name) => counted.has(name))));
  const place: Place = { blocks: [], near: false, said: false };
  return head.some(isBound) || body.some((command) => leavesHere(command, isBound(command), place));
}

function isEndlessLoop(loop: Loop): boolean {
  const sleeps = [...loop.head, ...loop.body].some((command) => command.name === 'sleep');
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
    (loopsOf(segments)?.some(isEndlessLoop) ?? true) ||
    segments.some(
      (words) =>
        followsForEver(words) ||
        words.some((word) => word.nested.some(runs)) ||
        (!isTimed(words) && interpreterScriptWords(words).some((word) => runs(word.text))),
    )
  );
}
