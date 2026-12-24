/**
 * Print what a session used.
 *
 * @packageDocumentation
 */

import type { CountedAgent, SessionCount, Window } from './count-session.js';
import {
  byModel,
  dollarsOf,
  PRICES_READ_ON,
  TOKEN_KINDS,
  withoutPrice,
  type Use,
} from './tokens.js';

const PLACES_SHOWN = 5;

const number = (value: number): string => value.toLocaleString('en-GB');

const counted = (value: number, one: string): string =>
  `${number(value)} ${one}${value === 1 ? '' : 's'}`;

function money(uses: readonly Use[]): string {
  const dollars = `$${dollarsOf(uses).toFixed(2)}`;
  return withoutPrice(uses).length === 0 ? dollars : `${dollars} and tokens with no price`;
}

const tokenLines = (uses: readonly Use[]): readonly string[] =>
  byModel(uses).map(({ model, tokens }) => {
    const kinds = TOKEN_KINDS.map((kind) => `${kind} ${number(tokens[kind])}`);
    return `  ${model}: ${kinds.join(', ')}`;
  });

function agentLine(agent: CountedAgent): string {
  const { id, type, run, first, last, turns, briefCharacters, cuts, uses } = agent;
  return [
    `  ${id}`,
    type,
    ...(run === undefined ? [] : [`workflow ${run}`]),
    `${first ?? 'no row'} to ${last ?? 'no row'}`,
    counted(turns, 'turn'),
    briefCharacters === undefined
      ? 'no brief'
      : `brief of ${counted(briefCharacters, 'character')}`,
    `context cut ${counted(cuts, 'time')}`,
    money(uses),
  ].join('  ');
}

function unreadableLine(places: readonly string[]): string {
  const line = `- Rows that could not be read, and are not counted: ${number(places.length)}`;
  const more = places.length - PLACES_SHOWN;
  const shown = [
    ...places.slice(0, PLACES_SHOWN),
    ...(more > 0 ? [`and ${number(more)} more`] : []),
  ].join('; ');
  return places.length === 0 ? `${line}.` : `${line} (${shown}).`;
}

function noteLines(count: SessionCount, all: readonly Use[]): readonly string[] {
  const unpriced = withoutPrice(all);
  return [
    `- So far: the last row counted is of ${count.lastRow ?? 'no time, since there is none'}.`,
    `- List price at the standard speed, and not a bill. The price table is of ${PRICES_READ_ON}.`,
    ...(unpriced.length === 0
      ? ['- Models that have no price: none.']
      : ['- Models that have no price. The sum is without them:', ...tokenLines(unpriced)]),
    unreadableLine(count.unreadable),
    `- Calls with no usage, counted as turns and not in the money: ${number(count.callsWithNoUsage)}.`,
    `- Compaction calls with no usage: ${number(count.compactionsWithNoUsage)}.`,
    '- The platform also makes calls that no transcript holds. They are not here.',
    '- A last time minus a first time holds waits, so it is no working time.',
  ];
}

/** The lines of a count. */
export function printCount(count: SessionCount, { from, until }: Window): readonly string[] {
  const { main, agents, nobody } = count;
  const agentUses = agents.flatMap(({ uses }) => uses);
  const turns = agents.reduce((sum, agent) => sum + agent.turns, 0);
  const all = [...main.uses, ...agentUses, ...nobody.uses];
  const isOpen = from === undefined && until === undefined;
  return [
    `Session ${count.id}, so far`,
    ...(isOpen ? [] : [`Only from ${from ?? 'its start'} until before ${until ?? 'now'}`]),
    '',
    `Main session: ${counted(main.turns, 'turn')}, context cut ${counted(main.cuts, 'time')}, ${money(main.uses)}`,
    ...tokenLines(main.uses),
    '',
    'Agents, in the order of their starts:',
    ...agents.map(agentLine),
    '',
    `Agents together: ${counted(agents.length, 'agent')}, ${counted(turns, 'turn')}, ${money(agentUses)}`,
    `Compaction calls that name nobody: ${number(nobody.calls)}, ${money(nobody.uses)}`,
    `Sum: ${money(all)}`,
    '',
    'What this is, and what it lacks:',
    ...noteLines(count, all),
  ];
}
