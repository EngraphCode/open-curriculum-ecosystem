import { describe, expect, it } from 'vitest';

import {
  called,
  computerWith,
  FOLDER,
  lines,
  type Row,
  said,
  SESSION,
} from './test-helpers/session-files.js';
import { lookAtLimits } from './waits.js';

const SIXTEEN = 975_000;
const THIRTY_ONE = 1_875_000;
const FIFTY_ONE = 3_075_000;

const event = (tool: string, input: Row): string =>
  JSON.stringify({
    session_id: 's1',
    transcript_path: SESSION,
    tool_name: tool,
    tool_input: input,
  });

/** What was told, and how long after the event each look came, for an agent a1 that hangs. */
async function looksOf(
  payload: string,
  {
    clock = '10:00',
    meta = {},
    main = [],
    others = [],
  }: {
    readonly clock?: string;
    readonly meta?: Row;
    readonly main?: readonly Row[];
    readonly others?: readonly (readonly [string, string])[];
  } = {},
): Promise<{ readonly after: readonly number[]; readonly told: string | undefined }> {
  const files = new Map([
    [SESSION, lines(main)],
    [`${FOLDER}/agent-a1.jsonl`, lines([said('10:00')])],
    [`${FOLDER}/agent-a1.meta.json`, JSON.stringify(meta)],
    ...others,
  ]);
  const after: number[] = [];
  const wait = (ms: number): Promise<void> => {
    after.push((after.at(-1) ?? 0) + ms);
    return Promise.resolve();
  };
  const result = await lookAtLimits(payload, '/checkout', computerWith(files, clock), wait);
  return { after, told: result.ok ? result.value : result.error };
}

describe('the wait after a call that starts an agent', () => {
  it.each([
    ['reviewer', SIXTEEN],
    ['implementer', THIRTY_ONE],
    ['coordinator', FIFTY_ONE],
  ])('is one, until a %s would be over', async (type, wait) => {
    const { after } = await looksOf(event('Agent', { subagent_type: type }));

    expect(after).toEqual([wait]);
  });

  it('is the shortest where the call names no type', async () => {
    expect((await looksOf(event('Agent', { prompt: 'a job' }))).after).toEqual([SIXTEEN]);
  });
});

describe('the look at the end of a wait', () => {
  it('tells also where another look was less than two minutes ago', async () => {
    const lookedAt = Date.parse('2000-01-01T10:15:00.000Z');
    const state = JSON.stringify({ lookedAt, told: [] });

    const { told } = await looksOf(event('Agent', {}), {
      clock: '10:16',
      others: [['/checkout/.claude/logs/subagent-limits/s1.json', state]],
    });

    expect(told).toContain('a1');
  });
});

describe('the wait after a message to an agent', () => {
  it('goes by the type of an agent that a subagent started by that name', async () => {
    const starter = lines([called('09:59', 't1', 'Agent', { name: 'mender' })]);
    const meta = { agentType: 'builder', toolUseId: 't1-Agent', parentAgentId: 'b2' };

    const { after } = await looksOf(event('SendMessage', { to: 'mender' }), {
      meta,
      others: [[`${FOLDER}/agent-b2.jsonl`, starter]],
    });

    expect(after).toEqual([THIRTY_ONE]);
  });

  it.each(['main', 'uds:/run/peer', 'Another session (12ab)'])(
    'reads nothing for %s, which can be no subagent',
    async (to) => {
      const read: string[] = [];
      const files = computerWith(new Map([[SESSION, '']]), '10:00');
      const ports = {
        ...files,
        list: (folder: string) => {
          read.push(folder);
          return files.list(folder);
        },
        eachLine: (path: string) => {
          read.push(path);
          return true;
        },
      };

      await lookAtLimits(event('SendMessage', { to }), '/checkout', ports, () => Promise.resolve());

      expect(read).toEqual([]);
    },
  );

  it('goes by the type of the agent with that id', async () => {
    const meta = { agentType: 'builder' };

    expect((await looksOf(event('SendMessage', { to: 'a1' }), { meta })).after).toEqual([
      THIRTY_ONE,
    ]);
  });

  it('goes by the type of the agent that was given that name', async () => {
    const main = [called('09:59', 't1', 'Agent', { name: 'mender' })];
    const meta = { agentType: 'coordinator', toolUseId: 't1-Agent' };

    expect((await looksOf(event('SendMessage', { to: 'mender' }), { meta, main })).after).toEqual([
      FIFTY_ONE,
    ]);
  });

  it.each(['main', 'another-session'])(
    'is none where %s is no subagent of this session',
    async (to) => {
      expect(await looksOf(event('SendMessage', { to }), { clock: '10:16' })).toEqual({
        after: [],
        told: undefined,
      });
    },
  );

  const twoMenders = {
    main: [
      called('09:58', 't1', 'Agent', { name: 'mender' }),
      called('09:59', 't2', 'Agent', { name: 'mender' }),
    ],
    meta: { agentType: 'builder', toolUseId: 't1-Agent' },
    others: [
      [`${FOLDER}/agent-a2.jsonl`, lines([said('10:00')])],
      [
        `${FOLDER}/agent-a2.meta.json`,
        JSON.stringify({ agentType: 'coordinator', toolUseId: 't2-Agent' }),
      ],
    ],
  } as const;

  it('ends after a look at each limit where one name has several types', async () => {
    const { after } = await looksOf(event('SendMessage', { to: 'mender' }), twoMenders);

    expect(after).toEqual([SIXTEEN, THIRTY_ONE, FIFTY_ONE]);
  });

  it('ends at the first look that has something to tell', async () => {
    const { after, told } = await looksOf(event('SendMessage', { to: 'mender' }), {
      ...twoMenders,
      clock: '10:31',
    });

    expect(after).toEqual([SIXTEEN]);
    expect(told).toContain('a1');
  });
});
