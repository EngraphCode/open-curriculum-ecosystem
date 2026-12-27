/**
 * Print how a session and its agents began.
 *
 * @packageDocumentation
 */

import type { CountedAgent } from './count-session.js';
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

function filesText(files: readonly FileRead[]): string {
  const more = files.length - FILES_SHOWN;
  const shown = files
    .slice(0, FILES_SHOWN)
    .map(({ path, characters }) => `${counted(characters, 'character')} of ${path}`);
  return files.length === 0
    ? 'no file'
    : [...shown, ...(more > 0 ? [`and ${number(more)} more`] : [])].join('; ');
}

/** The two lines of a start. */
export function startLines(start: Start | undefined): readonly string[] {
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
      : ` before the first edit of code (${edit.name} of ${edit.path ?? 'no path'})`;
  return `    page: ${how}${when}; ${briefText(isInBrief)}`;
}

/** The lines of an agent's start. One that this session carried on began in another. */
export function agentStartLines(agent: CountedAgent, { page }: StartsAsked): readonly string[] {
  return agent.isBriefElsewhere
    ? ['    start: in another session']
    : [...startLines(startOf(agent.work)), ...(page === undefined ? [] : [pageLine(agent, page)])];
}

/** The middle figure: of an even number, the lower of the two. */
const middle = (figures: readonly number[]): number | undefined =>
  figures.toSorted((a, b) => a - b)[Math.ceil(figures.length / 2) - 1];

function kindLine(type: string, starts: readonly Start[]): string {
  const acts = starts.flatMap(({ act }) => act?.held ?? []);
  const then =
    acts.length === 0
      ? 'no act'
      : `${figure(middle(acts))} at the first act, of the ${number(acts.length)} that had one`;
  const first = tokens(middle(starts.flatMap((start) => start.first ?? [])));
  return `  ${type}: ${counted(starts.length, 'agent')}, ${first} at the first request; ${then}`;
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
  '- A file that a shell command wrote is no act here, so an agent that works that way acts later, or never.',
  '- A file that came by a shell command, a skill or the platform itself is not on a list of files read.',
];
