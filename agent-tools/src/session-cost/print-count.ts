/**
 * Print what a session used.
 *
 * @packageDocumentation
 */

import {
  isOpen,
  type Calls,
  type CountedAgent,
  type SessionCount,
  type Window,
} from './count-session.js';
import { counted, number } from './print-number.js';
import {
  agentStartLines,
  kindLines,
  START_NOTES,
  mainStartLines,
  type StartsAsked,
} from './print-start.js';
import {
  dollarsOf,
  PRICES_READ_ON,
  TOKEN_KINDS,
  tokensIn,
  withoutPrice,
  type Use,
} from './tokens.js';

const PLACES_SHOWN = 5;

const usesIn = (calls: Calls): readonly Use[] => calls.flatMap((call) => call?.uses ?? []);

/** The uses of each model, in the order in which the models first come. */
const byModel = (uses: readonly Use[]): readonly (readonly [string, readonly Use[]])[] =>
  [...new Set(uses.map(({ model }) => model))].map((model) => [
    model,
    uses.filter((use) => use.model === model),
  ]);

interface Doubt {
  /** What is out of the sum though no call tells of it. */
  readonly alsoOut?: readonly string[];
  /** Whether calls of another session may be in the sum, so that it is not the least it can be. */
  readonly mayHoldCopies: boolean;
}

/** What the calls cost. A sum that leaves something out, or may hold too much, says so, and what. */
function money(calls: Calls, { alsoOut = [], mayHoldCopies }: Doubt): string {
  const uses = usesIn(calls);
  const noUsage = calls.filter((call) => call === undefined).length;
  const dearer = calls.filter((call) => call?.isDearer === true).length;
  const searches = calls.reduce((sum, call) => sum + (call?.searches ?? 0), 0);
  const out = [
    ...byModel(withoutPrice(uses)).map(
      ([model, some]) => `${counted(tokensIn(some), 'token')} of ${model} that have no price`,
    ),
    ...(noUsage > 0 ? [`${counted(noUsage, 'call')} with no usage`] : []),
    ...(dearer > 0 ? [`the extra price of ${counted(dearer, 'call')} (fast or US-only)`] : []),
    ...(searches > 0 ? [`the price of ${counted(searches, 'web search', 'web searches')}`] : []),
    ...alsoOut,
  ];
  const dollars = `$${dollarsOf(uses).toFixed(2)}`;
  const sum = out.length === 0 ? dollars : `${dollars}, without ${out.join(', ')}`;
  if (mayHoldCopies) {
    return `${sum}, and may hold calls copied from another session`;
  }
  return out.length === 0 ? sum : `at least ${sum}`;
}

const tokenLines = (uses: readonly Use[]): readonly string[] =>
  byModel(uses).map(([model, some]) => {
    const kinds = TOKEN_KINDS.map((kind) => ({
      kind,
      tokens: tokensIn(some.filter((use) => use.kind === kind)),
    })).filter(({ kind, tokens }) => kind !== 'cache write of unknown kind' || tokens > 0);
    const shown = kinds.map(({ kind, tokens }) => `${kind} ${number(tokens)}`).join(', ');
    return `  ${model}: ${shown}`;
  });

function briefOf({ isBriefElsewhere, briefCharacters }: CountedAgent): string {
  if (isBriefElsewhere) {
    return 'brief in another session';
  }
  return briefCharacters === undefined
    ? 'no brief'
    : `brief of ${counted(briefCharacters, 'character')}`;
}

function agentLine(agent: CountedAgent): string {
  const { id, type, run, first, last, turns, cuts, calls } = agent;
  return [
    `  ${id}`,
    type,
    ...(run === undefined ? [] : [`workflow ${run}`]),
    `${first ?? 'no row'} to ${last ?? 'no row'}`,
    counted(turns, 'turn'),
    briefOf(agent),
    `context cut ${counted(cuts, 'time')}`,
    money(calls, { mayHoldCopies: false }),
  ].join('  ');
}

function unreadableLines(places: readonly string[]): readonly string[] {
  const more = places.length - PLACES_SHOWN;
  const shown = [
    ...places.slice(0, PLACES_SHOWN),
    ...(more > 0 ? [`and ${number(more)} more`] : []),
  ].join('; ');
  return places.length === 0
    ? []
    : [`- Rows that could not be read, and are not counted: ${number(places.length)} (${shown}).`];
}

/** What is out of the sum though no call tells of it. */
const unseen = ({ unreadable, agentsWithNoFile }: SessionCount): readonly string[] => [
  ...(unreadable.length > 0 ? [`${counted(unreadable.length, 'row')} that could not be read`] : []),
  ...(agentsWithNoFile > 0 ? [`${counted(agentsWithNoFile, 'agent')} with no file`] : []),
];

/** What is said of the other sessions, whose calls are not in the sum. */
function otherSessionLines({
  origins,
  claimedBy,
  elsewhere,
  carried,
}: SessionCount): readonly string[] {
  const ids = new Set(origins.flatMap(({ id }) => id ?? []));
  const waysOf = (id: string): string =>
    [...new Set(origins.filter((origin) => origin.id === id).map(({ via }) => via))].join(', ');
  return [
    '- Earlier sessions, teammates and sessions that this one started are not in this sum.',
    ...[...ids].map(
      (id) => `- It comes from session ${id} (${waysOf(id)}), whose own calls are counted apart.`,
    ),
    ...[...carried].map(
      ([id, calls]) =>
        `- Calls of its agents that stand in the files of session ${id}, and are in this sum: ${number(calls)}.`,
    ),
    ...claimedBy.map(
      (id) =>
        `- Session ${id} says that this one goes on from it, and this one does not. Calls copied from it may be in this sum. Its agents' files were not read, and may hold calls of this session that are not in this sum.`,
    ),
    ...[...elsewhere].map(
      ([id, calls]) =>
        `- Calls in its agents' files that belong to session ${id}, and are not in this sum: ${number(calls)}.`,
    ),
  ];
}

const windowLines = (window: Window): readonly string[] =>
  isOpen(window)
    ? []
    : [`Only from ${window.from ?? 'its start'} until before ${window.until ?? 'now'}`];

/** The lines of a count, with how each began where `starts` asks for it. */
export function printCount(
  count: SessionCount,
  window: Window,
  starts?: StartsAsked,
): readonly string[] {
  const ifAsked = (lines: (asked: StartsAsked) => readonly string[]): readonly string[] =>
    starts === undefined ? [] : lines(starts);
  const { main, agents, nobody } = count;
  const agentCalls = agents.flatMap(({ calls }) => calls);
  const all = [...main.calls, ...agentCalls, ...nobody];
  const unpriced = withoutPrice(usesIn(all));
  const turns = agents.reduce((sum, agent) => sum + agent.turns, 0);
  const mayHoldCopies = count.claimedBy.length > 0 || count.isCopyUnsure;
  return [
    `Session ${count.id}, so far`,
    ...windowLines(window),
    '',
    `Main session: ${counted(main.turns, 'turn')}, context cut ${counted(main.cuts, 'time')}, ${money(main.calls, { mayHoldCopies })}`,
    ...ifAsked(() => mainStartLines(count)),
    ...tokenLines(usesIn(main.calls)),
    '',
    'Agents, in the order of their starts:',
    ...agents.flatMap((agent) => [
      agentLine(agent),
      ...ifAsked((asked) => agentStartLines(agent, asked)),
    ]),
    '',
    ...ifAsked(() => kindLines(agents)),
    `Agents together: ${counted(agents.length, 'agent')}, ${counted(turns, 'turn')}, ${money(agentCalls, { mayHoldCopies: false })}`,
    `Compaction calls that name nobody: ${number(nobody.length)}, ${money(nobody, { mayHoldCopies: false })}`,
    `Sum: ${money(all, { alsoOut: unseen(count), mayHoldCopies })}`,
    '',
    'What this is, and what it lacks:',
    `- So far: the last row counted is of ${count.lastRow ?? 'no time, since there is none'}.`,
    `- List price at the standard speed, and not a bill. The price table is of ${PRICES_READ_ON}.`,
    ...(unpriced.length === 0
      ? []
      : ['- Tokens that have no price. The sum is without them:', ...tokenLines(unpriced)]),
    ...unreadableLines(count.unreadable),
    ...otherSessionLines(count),
    '- The platform also makes calls that no transcript holds. They are not here.',
    '- A last time minus a first time holds waits, so it is no working time.',
    ...ifAsked(() => START_NOTES),
  ];
}
