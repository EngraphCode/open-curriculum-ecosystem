/**
 * Print how a session and its agents began.
 *
 * @packageDocumentation
 */

import type { CountedAgent, SessionCount } from './count-session.js';
import { counted, number } from './print-number.js';
import { pageRead, startOf, type FileRead, type Start } from './start-of-work.js';

const FILES_SHOWN = 10;

/** What is asked about the starts. */
export interface StartsAsked {
  /** The end of the path of a page to look for. */
  readonly page: string | undefined;
}

const tokens = (held: number | undefined): string =>
  held === undefined ? 'an unknown number of tokens' : counted(held, 'token');

const figure = (held: number | undefined): string =>
  held === undefined ? 'unknown' : number(held);

/** A path as it is printed: on one line, and with nothing in it that a terminal obeys. */
const pathText = (path: string): string => path.replaceAll(/[\p{C}\p{Zl}\p{Zp}]+/gu, '\uFFFD');

function filesText(files: readonly FileRead[]): string {
  const more = files.length - FILES_SHOWN;
  const shown = files
    .slice(0, FILES_SHOWN)
    .map(({ path, characters }) => `${counted(characters, 'character')} of ${pathText(path)}`);
  return files.length === 0
    ? 'no file'
    : [...shown, ...(more > 0 ? [`and ${number(more)} more`] : [])].join('; ');
}

/** The two lines of a start. */
function startLines(start: Start | undefined): readonly string[] {
  if (start === undefined) {
    return ['    start: no request'];
  }
  const { first, act, last, cuts, files } = start;
  const then =
    act === undefined
      ? `no act; ${figure(last)} at the last request`
      : `${figure(act.held)} at the first act (${act.name})`;
  return [
    `    start: ${tokens(first)} at the first request; ${then}, after ${counted(cuts, 'cut')}`,
    `    ${act === undefined ? 'read to the end' : 'read before it'}: ${filesText(files)}`,
  ];
}

function briefText(isInBrief: boolean | undefined): string {
  if (isInBrief === undefined) {
    return 'there is no brief';
  }
  return isInBrief ? 'the brief names it' : 'the brief does not name it';
}

function pageLine({ work }: CountedAgent, page: string): string {
  const { edit, how, isInBrief } = pageRead(work, page);
  const when =
    edit === undefined
      ? '; no code'
      : ` before the first edit of code (${edit.name} of ${pathText(edit.path ?? 'no path')})`;
  return `    page: ${how}${when}; ${briefText(isInBrief)}`;
}

/** What stands for a start that this session's own files do not hold. */
const ELSEWHERE: readonly string[] = ['    start: in another session'];

/**
 * The lines of the main session's start. One that holds a copy of another's calls, or was compacted
 * out of another, began in that one. Where only the other says so, the start may be the other's.
 */
export function mainStartLines({ main, origins, claimedBy }: SessionCount): readonly string[] {
  if (origins.some(({ via, isCopied }) => isCopied || via === 'compact')) {
    return ELSEWHERE;
  }
  const [start = '', ...files] = startLines(startOf(main.work));
  const doubt = claimedBy.length === 0 ? '' : '; may be the start of another session';
  return [`${start}${doubt}`, ...files];
}

/** The lines of an agent's start. One that this session carried on began in another. */
export function agentStartLines(agent: CountedAgent, { page }: StartsAsked): readonly string[] {
  return agent.isBriefElsewhere
    ? ELSEWHERE
    : [...startLines(startOf(agent.work)), ...(page === undefined ? [] : [pageLine(agent, page)])];
}

/** The middle figure: of an even number, the lower of the two. */
const middle = (figures: readonly number[]): number | undefined =>
  figures.toSorted((a, b) => a - b)[Math.ceil(figures.length / 2) - 1];

/** The middle of the figures that are known, and how many are not. */
function middleOf(
  figures: readonly (number | undefined)[],
  print: (held: number | undefined) => string,
  at: string,
): string {
  const known = figures.flatMap((held) => held ?? []);
  const unknown = figures.length - known.length;
  const text = `${print(middle(known))} at ${at}`;
  return unknown === 0 ? text : `${text} (${number(unknown)} unknown)`;
}

function kindLine(type: string, starts: readonly Start[]): string {
  const acts = starts.flatMap(({ act }) => act ?? []);
  const first = middleOf(
    starts.map((start) => start.first),
    tokens,
    'the first request',
  );
  const held = acts.map((act) => act.held);
  const then =
    acts.length === 0
      ? 'no act'
      : `${middleOf(held, figure, 'the first act')}, of the ${number(acts.length)} that had one`;
  return `  ${type}: ${counted(starts.length, 'agent')}, ${first}; ${then}`;
}

/** One line for each kind of agent that began in this session. */
export function kindLines(agents: readonly CountedAgent[]): readonly string[] {
  const kinds = new Map<string, readonly Start[]>();
  for (const { type, work } of agents.filter(({ isBriefElsewhere }) => !isBriefElsewhere)) {
    const start = startOf(work);
    kinds.set(type, [...(kinds.get(type) ?? []), ...(start === undefined ? [] : [start])]);
  }
  return [
    'Starts by kind of agent, each figure the middle one:',
    ...[...kinds]
      .filter(([, starts]) => starts.length > 0)
      .map(([type, some]) => kindLine(type, some)),
    '',
  ];
}

/** What the figures of a start are, and what they lack. */
export const START_NOTES: readonly string[] = [
  '- What a start gives in tokens is what a request was sent: its input, with what it wrote to the cache and read from it. A file is in characters, and stands once, with all that Read gave of it.',
  '- A file that a shell command wrote is no act here, nor an edit of code, so an agent that works that way acts later, or never. An act that failed counts as one.',
  '- A file that came by a shell command, a skill or the platform itself is not on a list of files read.',
];
