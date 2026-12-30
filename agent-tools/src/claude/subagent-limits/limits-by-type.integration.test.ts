import { describe, expect, it } from 'vitest';

import { lookAtEvent } from './look.js';
import {
  at,
  called,
  computerWith,
  endedTurn,
  FOLDER,
  lines,
  type Row,
  said,
  SESSION,
} from './test-helpers/session-files.js';

const PAYLOAD = JSON.stringify({ session_id: 's1', transcript_path: SESSION });

interface Agent {
  readonly meta: Readonly<Record<string, unknown>>;
  readonly rows: readonly Row[];
}

/** What a look at a time of day tells of these agents. */
function toldAt(clock: string, agents: Readonly<Record<string, Agent>>): string | undefined {
  const files = new Map([
    [SESSION, ''],
    ...Object.entries(agents).flatMap(([id, { meta, rows }]) => [
      [`${FOLDER}/agent-${id}.jsonl`, lines(rows)] as const,
      [`${FOLDER}/agent-${id}.meta.json`, JSON.stringify(meta)] as const,
    ]),
  ]);
  const result = lookAtEvent(PAYLOAD, '/checkout', computerWith(files, clock));
  return result.ok ? result.value : result.error;
}

/** An agent that was started at ten, ended its turn, and hangs. */
const silent = (meta: Agent['meta']): Agent => ({
  meta,
  rows: [said('10:00'), endedTurn('10:01', 't1')],
});

/** An agent that made so many turns in its first minute. */
const busy = (agentType: string, turns: number): Agent => ({
  meta: { agentType },
  rows: [
    { type: 'user', timestamp: at('10:00'), message: { content: 'the job' } },
    ...Array.from({ length: turns }, (_, turn) => called('10:01', `t${turn}`, 'Read')),
  ],
});

describe('the limit of each type of agent', () => {
  it.each([
    ['reviewer', '10:15', '10:16', '16 minutes', 'limit of 15 minutes or 15 turns'],
    ['implementer', '10:30', '10:31', '31 minutes', 'limit of 30 minutes or 25 turns'],
    ['builder', '10:30', '10:31', '31 minutes', 'limit of 30 minutes or 25 turns'],
    ['coordinator', '10:50', '10:51', '51 minutes', 'limit of 50 minutes or 50 turns'],
  ])('tells of a silent %s one minute past it, not at it', (type, reached, past, ran, limit) => {
    const agents = { a1: silent({ agentType: type }) };

    expect(toldAt(reached, agents)).toBeUndefined();
    const told = toldAt(past, agents);
    expect(told).toContain(ran);
    expect(told).toContain(type);
    expect(told).toContain(limit);
  });

  it.each([
    ['reviewer', 15],
    ['implementer', 25],
    ['builder', 25],
    ['coordinator', 50],
  ])('tells of a %s in its first turn past %i, not at it', (type, turns) => {
    expect(toldAt('10:02', { a1: busy(type, turns) })).toBeUndefined();
    expect(toldAt('10:02', { a1: busy(type, turns + 1) })).toContain(`${turns + 1} turns`);
  });

  it('is the shortest one where the type is not known, and the message says so', () => {
    const agents = { a1: silent({}) };

    expect(toldAt('10:15', agents)).toBeUndefined();
    expect(toldAt('10:16', agents)).toContain('type unknown');
  });

  it('is measured for each agent by its own type', () => {
    const agents = {
      a1: silent({ agentType: 'reviewer' }),
      b2: silent({ agentType: 'coordinator' }),
    };
    const told = toldAt('10:40', agents);

    expect(told).toContain('- a1');
    expect(told).not.toContain('- b2');
  });
});

describe('an agent that a subagent started', () => {
  const nested = silent({ agentType: 'reviewer', parentAgentId: 'b2', spawnDepth: 2 });

  it('is told of with the one that started it, who is to act first', () => {
    const told = toldAt('10:20', {
      a1: nested,
      b2: silent({ agentType: 'coordinator', description: 'Lead the goal' }),
    });

    expect(told).toContain('started by b2 ("Lead the goal")');
    expect(told).toContain('that subagent is to act');
  });

  it('names its starter also where nothing more is known of that one', () => {
    expect(toldAt('10:20', { a1: nested })).toContain('started by b2');
  });

  it('is not spoken of where the reader started the agent', () => {
    expect(toldAt('10:20', { a1: silent({ agentType: 'reviewer' }) })).not.toContain('started by');
  });
});
