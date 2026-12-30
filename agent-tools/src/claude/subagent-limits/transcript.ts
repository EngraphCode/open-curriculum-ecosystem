/**
 * One transcript, read line by line, and what the measure keeps of it.
 *
 * @packageDocumentation
 */

import { parseJsonLine } from '../../core/parse-json-line.js';
import { NOTICE_MARK, type NoticedEnd, noticedEndsIn } from './endings.js';
import type { EachLine } from './lines.js';
import { hostTextIn, type Moment, momentIn, STOPPED } from './rows.js';
import { STOP, stopsIn, type TaskEnd } from './stops.js';

/** The ends of tasks that a transcript tells of: those of agents that its owner started or stopped. */
export interface ToldEnds {
  readonly noticed: readonly NoticedEnd[];
  readonly stops: readonly TaskEnd[];
}

/** The transcript of an agent. */
export interface AgentTranscript extends ToldEnds {
  /** What happened, in order. */
  readonly moments: readonly Moment[];
  /** How many lines it has that are not empty. The last may be half a row. */
  readonly lines: number;
}

/** Read an agent's transcript whole; `undefined` where it cannot be read. */
export function readAgent(path: string, eachLine: EachLine): AgentTranscript | undefined {
  return readRows(path, eachLine, () => true);
}

/**
 * Read of a session's own transcript only the ends that it tells of; `undefined` where it cannot be
 * read. It is long, and few of its rows hold one, so no other row is parsed.
 */
export function readEnds(path: string, eachLine: EachLine): ToldEnds | undefined {
  return readRows(
    path,
    eachLine,
    (line) => line.includes(NOTICE_MARK) || line.includes(`"${STOP}"`) || line.includes(STOPPED),
  );
}

/** The ids of the calls in a transcript that started an agent by this name. */
export function callsThatNamed(name: string, path: string, eachLine: EachLine): readonly string[] {
  const { moments = [] } = readRows(path, eachLine, (line) => line.includes('"Agent"')) ?? {};
  return moments
    .flatMap((moment) => (moment.kind === 'turn' ? moment.calls : []))
    .filter(({ agentName }) => agentName === name)
    .map(({ id }) => id);
}

function readRows(
  path: string,
  eachLine: EachLine,
  isWanted: (line: string) => boolean,
): AgentTranscript | undefined {
  const moments: Moment[] = [];
  const noticed: NoticedEnd[] = [];
  let lines = 0;
  const isRead = eachLine(path, (line) => {
    lines += line === '' ? 0 : 1;
    if (!isWanted(line)) {
      return;
    }
    const row = parseJsonLine(line);
    const moment = momentIn(row);
    if (moment !== undefined) {
      moments.push(moment);
    }
    const said = line.includes(NOTICE_MARK) ? hostTextIn(row) : undefined;
    noticed.push(...(said === undefined ? [] : noticedEndsIn(said)));
  });
  return isRead ? { moments, noticed, stops: stopsIn(moments), lines } : undefined;
}
