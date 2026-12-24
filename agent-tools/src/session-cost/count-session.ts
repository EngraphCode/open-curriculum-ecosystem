/**
 * Count what a session and its agents used: each call once in the whole tree, for the main session
 * if its file has it, else for the first agent that has it.
 *
 * @packageDocumentation
 */

import { compareText } from '../skill-use/compare-text.js';
import type { AgentRows, SessionRows } from './read-session.js';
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

/** The rows that tell when a session worked. */
const isWork = (row: Row): row is Extract<Row, { at: string }> =>
  row.kind === 'call' || (row.kind === 'user' && !row.isMeta);

interface Call {
  readonly at: string;
  readonly used: Used | undefined;
}

/** The calls that are not counted yet. A call is of the time of its first row, and its last usage counts. */
function newCalls(rows: readonly Row[], counted: Set<string>): readonly Call[] {
  const calls = new Map<string, Call>();
  const fresh = rows.filter((row) => row.kind === 'call').filter(({ key }) => !counted.has(key));
  for (const { key, at, used } of fresh) {
    const before = calls.get(key);
    calls.set(key, { at: before?.at ?? at, used: used ?? before?.used });
  }
  for (const key of calls.keys()) {
    counted.add(key);
  }
  return [...calls.values()];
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
        briefCharacters: isBriefElsewhere ? undefined : rows.find(isBrief)?.characters,
      };
    },
  );
  const ids = new Set(['main', ...session.agents.map(({ id }) => id)]);
  const rows = [session.main, ...session.agents.map((agent) => agent.rows)].flat();
  const named = rows.flatMap((row) => (row.kind === 'user' && isIn(row) ? (row.agent ?? []) : []));
  const isOpen = window.from === undefined && window.until === undefined;
  return {
    id: session.id,
    main,
    agents: agents.filter(({ first, calls }) => isOpen || first !== undefined || calls.length > 0),
    nobody: compactionsOf((owner) => owner === undefined || !ids.has(owner)),
    lastRow: lastOf([...rows.filter(isWork), ...compactions].filter(isIn)),
    agentsWithNoFile: new Set(named.filter((id) => !session.filed.has(id))).size,
    elsewhere: elsewhereOf(session.elsewhere, isIn),
    carried: carriedOf(agents, session.id),
    origins: session.origins,
    claimedBy: session.claimedBy,
    isCopyUnsure: session.isCopyUnsure,
    unreadable: session.unreadable,
  };
}
