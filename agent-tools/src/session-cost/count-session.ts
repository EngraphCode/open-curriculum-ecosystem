/**
 * Count what a session and its agents used: each call once in the whole tree, for the main session
 * if its file has it, else for the first agent that has it.
 *
 * @packageDocumentation
 */

import { compareText } from '../skill-use/compare-text.js';
import type { AgentRows, SessionRows } from './read-session.js';
import type { Call, Work } from './start-of-work.js';
import { sizeOf } from './tool-calls.js';
import { isBrief, type Origin, type Row } from './transcript.js';
import type { Used } from './usage.js';

/** The times that are counted: from the first, which is in it, until the second, which is not. */
export interface Window {
  readonly from: string | undefined;
  readonly until: string | undefined;
}

/** What each of some calls used; none for a call that gives no usage. */
export type Calls = readonly (Used | undefined)[];

/** What one session or agent used. */
interface Counted {
  readonly turns: number;
  /** How many times its context was cut. */
  readonly cuts: number;
  /** Its turns and its compaction calls. */
  readonly calls: Calls;
  readonly work: Work;
}

/** What an agent used. */
export interface CountedAgent
  extends Counted, Pick<AgentRows, 'id' | 'type' | 'run' | 'home' | 'isBriefElsewhere'> {
  /** None where it has no row yet. */
  readonly first: string | undefined;
  readonly last: string | undefined;
  /** The size of its brief, where this session wrote it. */
  readonly briefCharacters: number | undefined;
}

/** What a session used. */
export interface SessionCount {
  readonly id: string;
  readonly main: Counted;
  /** In the order of their starts. */
  readonly agents: readonly CountedAgent[];
  /** The compaction calls that name nobody whose file is here. */
  readonly nobody: Calls;
  readonly lastRow: string | undefined;
  /** How many agents its rows name that have no file. */
  readonly agentsWithNoFile: number;
  /** How many calls in its agents' files belong to each other session. */
  readonly elsewhere: ReadonlyMap<string, number>;
  /** How many calls that are counted stand in the files of each other session. */
  readonly carried: ReadonlyMap<string, number>;
  readonly origins: readonly Origin[];
  readonly claimedBy: readonly string[];
  readonly isCopyUnsure: boolean;
  readonly unreadable: readonly string[];
}

/** Whether all times are counted. */
export const isOpen = ({ from, until }: Window): boolean =>
  from === undefined && until === undefined;

/** The rows that tell when a session worked. */
const isWork = (row: Row): row is Extract<Row, { at: string }> =>
  row.kind === 'call' || (row.kind === 'user' && !row.isMeta);

/**
 * The calls that are not counted yet. A call is of the time of its first row, its last usage counts,
 * and it has the tools of all its rows.
 */
function newCalls(rows: readonly Row[], counted: Set<string>): readonly Call[] {
  const calls = new Map<string, Call>();
  const fresh = rows.filter((row) => row.kind === 'call').filter(({ key }) => !counted.has(key));
  for (const { key, at, used, tools } of fresh) {
    const before = calls.get(key) ?? { at, used: undefined, tools: [] };
    calls.set(key, {
      key,
      at: before.at,
      used: used ?? before.used,
      tools: [...before.tools, ...tools],
    });
  }
  for (const key of calls.keys()) {
    counted.add(key);
  }
  return [...calls.values()];
}

/** The size of an agent's brief, in Unicode code points. */
function briefSizeOf(rows: readonly Row[]): number | undefined {
  const brief = rows.find(isBrief);
  return brief && sizeOf(brief.text);
}

const startOf = ({ rows }: AgentRows): string => rows.find(isWork)?.at ?? '~';

const inOrderOfStart = (agents: readonly AgentRows[]): readonly AgentRows[] =>
  agents.toSorted((a, b) => compareText(startOf(a), startOf(b)) || compareText(a.id, b.id));

/** The last time of the rows, whose order across files is not known. */
const lastOf = (rows: readonly { readonly at: string }[]): string | undefined =>
  rows
    .map(({ at }) => at)
    .toSorted(compareText)
    .at(-1);

/** The number of calls of each session that has any. */
const bySession = (
  sessions: readonly string[],
  callsOf: (session: string) => number,
): ReadonlyMap<string, number> =>
  new Map(
    [...new Set(sessions)]
      .map((session): [string, number] => [session, callsOf(session)])
      .filter(([, calls]) => calls > 0),
  );

type IsIn = (row: { readonly at: string }) => boolean;

/** The calls in this session's folder that belong to other sessions. */
const elsewhereOf = (rows: SessionRows['elsewhere'], isIn: IsIn): SessionCount['elsewhere'] =>
  bySession(
    rows.map(({ session = '' }) => session),
    (other) =>
      newCalls(
        rows.filter(({ session }) => session === other),
        new Set(),
      ).filter(isIn).length,
  );

/** The counted calls of agents whose files stand in the folders of other sessions. */
const carriedOf = (agents: readonly CountedAgent[], id: string): SessionCount['carried'] =>
  bySession(
    agents.map(({ home }) => home).filter((home) => home !== id),
    (other) =>
      agents.filter(({ home }) => home === other).reduce((sum, { turns }) => sum + turns, 0),
  );

/** The agents that the rows name. */
const namedIn = (rows: readonly Row[], isIn: IsIn): readonly string[] => [
  ...new Set(rows.flatMap((row) => (row.kind === 'user' && isIn(row) ? (row.agent ?? []) : []))),
];

/** Count a session within a window. An agent with nothing in the window is left out. */
export function countSession(session: SessionRows, window: Window): SessionCount {
  const isIn: IsIn = ({ at }) => at >= (window.from ?? '') && at < (window.until ?? '~');
  const compactions = session.compactions.filter(isIn);
  const compactionsOf = (isWanted: (owner: string | undefined) => boolean): Calls =>
    compactions.filter(({ owner }) => isWanted(owner)).map(({ used }) => used);
  const keys = new Set<string>();
  const count = (id: string, rows: readonly Row[]): Counted => {
    const turns = newCalls(rows, keys).filter(isIn);
    return {
      turns: turns.length,
      cuts: rows.filter((row) => row.kind === 'cut' && isIn(row)).length,
      calls: [...turns.map(({ used }) => used), ...compactionsOf((owner) => owner === id)],
      work: { calls: turns, rows },
    };
  };
  const main = count('main', session.main);
  const agents = inOrderOfStart(session.agents).map(
    ({ id, type, run, home, isBriefElsewhere, rows }): CountedAgent => {
      const times = rows.filter(isWork).filter(isIn);
      return {
        ...count(id, rows),
        id,
        type,
        run,
        home,
        isBriefElsewhere,
        first: times[0]?.at,
        last: times.at(-1)?.at,
        briefCharacters: isBriefElsewhere ? undefined : briefSizeOf(rows),
      };
    },
  );
  const ids = new Set(['main', ...session.agents.map(({ id }) => id)]);
  const rows = [session.main, ...session.agents.map((agent) => agent.rows)].flat();
  const isAll = isOpen(window);
  return {
    id: session.id,
    main,
    agents: agents.filter(({ first, calls }) => isAll || first !== undefined || calls.length > 0),
    nobody: compactionsOf((owner) => owner === undefined || !ids.has(owner)),
    lastRow: lastOf([...rows.filter(isWork), ...compactions].filter(isIn)),
    agentsWithNoFile: namedIn(rows, isIn).filter((id) => !session.filed.has(id)).length,
    elsewhere: elsewhereOf(session.elsewhere, isIn),
    carried: carriedOf(agents, session.id),
    origins: session.origins,
    claimedBy: session.claimedBy,
    isCopyUnsure: session.isCopyUnsure,
    unreadable: session.unreadable,
  };
}
