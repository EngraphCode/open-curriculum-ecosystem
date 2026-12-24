/**
 * Count what a session and its agents used: each call once in the whole tree, for the main session
 * if its file has it, else for the first agent that has it.
 *
 * @packageDocumentation
 */

import { compareText } from '../skill-use/compare-text.js';
import type { Compaction } from './compactions.js';
import type { AgentRows, SessionRows } from './read-session.js';
import type { Use } from './tokens.js';
import type { Row } from './transcript.js';

/** The times that are counted: from the first, which is in it, until the second, which is not. */
export interface Window {
  readonly from: string | undefined;
  readonly until: string | undefined;
}

/** What one session or agent used. */
export interface Counted {
  readonly turns: number;
  /** How many times its context was cut. */
  readonly cuts: number;
  readonly uses: readonly Use[];
}

/** What an agent used. */
export interface CountedAgent extends Counted, Pick<AgentRows, 'id' | 'type' | 'run'> {
  /** None where it has no row yet. */
  readonly first: string | undefined;
  readonly last: string | undefined;
  readonly briefCharacters: number | undefined;
}

/** What a session used. */
export interface SessionCount {
  readonly id: string;
  readonly main: Counted;
  /** In the order of their starts. */
  readonly agents: readonly CountedAgent[];
  /** The compaction calls that name nobody whose file is here. */
  readonly nobody: { readonly calls: number; readonly uses: readonly Use[] };
  readonly lastRow: string | undefined;
  readonly callsWithNoUsage: number;
  readonly compactionsWithNoUsage: number;
  readonly unreadable: readonly string[];
}

/** The rows that tell when a session worked. */
const isWork = (row: Row): row is Extract<Row, { at: string }> =>
  row.kind === 'call' || (row.kind === 'user' && !row.isMeta);

interface Call {
  readonly at: string;
  readonly uses: readonly Use[] | undefined;
}

/** The calls that are not counted yet. A call is of the time of its first row, and its last usage counts. */
function newCalls(rows: readonly Row[], counted: Set<string>): readonly Call[] {
  const calls = new Map<string, Call>();
  const fresh = rows.filter((row) => row.kind === 'call').filter(({ key }) => !counted.has(key));
  for (const { key, at, uses } of fresh) {
    const before = calls.get(key);
    calls.set(key, { at: before?.at ?? at, uses: uses ?? before?.uses });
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

/** Count a session within a window. An agent with nothing in the window is left out. */
export function countSession(session: SessionRows, window: Window): SessionCount {
  const isIn = ({ at }: { readonly at: string }): boolean =>
    at >= (window.from ?? '') && at < (window.until ?? '~');
  const ids = new Set(['main', ...session.agents.map(({ id }) => id)]);
  const compactions = session.compactions.filter(isIn);
  const usesOf = (wanted: (compaction: Compaction) => boolean): readonly Use[] =>
    compactions.filter(wanted).flatMap(({ uses }) => uses ?? []);
  const keys = new Set<string>();
  let callsWithNoUsage = 0;
  const count = (id: string, rows: readonly Row[]): Counted => {
    const calls = newCalls(rows, keys).filter(isIn);
    callsWithNoUsage += calls.filter(({ uses }) => uses === undefined).length;
    return {
      turns: calls.length,
      cuts: rows.filter((row) => row.kind === 'cut' && isIn(row)).length,
      uses: [...calls.flatMap(({ uses }) => uses ?? []), ...usesOf(({ owner }) => owner === id)],
    };
  };
  const main = count('main', session.main);
  const agents = inOrderOfStart(session.agents).map(({ id, type, run, rows }): CountedAgent => {
    const times = rows.filter(isWork).filter(isIn);
    const brief = rows.find((row) => row.kind === 'user' && !row.isMeta);
    return {
      ...count(id, rows),
      id,
      type,
      run,
      first: times[0]?.at,
      last: times.at(-1)?.at,
      briefCharacters: brief?.kind === 'user' ? brief.characters : undefined,
    };
  });
  const isNobodys = ({ owner }: Compaction): boolean => owner === undefined || !ids.has(owner);
  const rows = [session.main, ...session.agents.map((agent) => agent.rows)].flat().filter(isWork);
  const isOpen = window.from === undefined && window.until === undefined;
  return {
    id: session.id,
    main,
    agents: agents.filter(({ first, uses }) => isOpen || first !== undefined || uses.length > 0),
    nobody: {
      calls: compactions.filter((call) => isNobodys(call) && call.uses !== undefined).length,
      uses: usesOf(isNobodys),
    },
    lastRow: lastOf([...rows, ...compactions].filter(isIn)),
    callsWithNoUsage,
    compactionsWithNoUsage: compactions.filter(({ uses }) => uses === undefined).length,
    unreadable: session.unreadable,
  };
}
