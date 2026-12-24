import { describe, expect, it } from 'vitest';

import type { CommandResult } from '../plans/command-result.js';
import { harness } from '../skill-use/test-helpers/in-memory-seams.js';
import { runSessionCost } from './command.js';

const PROJECT = '/invented/projects/alpha';
const SESSION = '00000000-0000-4000-8000-000000000001';
const EARLIER = '00000000-0000-4000-8000-000000000002';
const SUBAGENTS = `${SESSION}/subagents`;
const PRIVATE = 'PRIVATE WORDS';
const M = 1_000_000;

const at = (minute: string): string => `2027-01-04T10:${minute}:00.000Z`;

/** Usage in the order input, write of an hour, write of five minutes, read, output. */
const usage = ([input, hour, five, read, output]: readonly number[]): object => ({
  input_tokens: input,
  cache_creation: { ephemeral_1h_input_tokens: hour, ephemeral_5m_input_tokens: five },
  cache_read_input_tokens: read,
  output_tokens: output,
});

const call = (id: string, minute: string, used: object | undefined, over: object = {}): object => ({
  type: 'assistant',
  uuid: `row-${id}-${minute}`,
  requestId: `request-${id}`,
  timestamp: at(minute),
  message: { id, model: 'claude-opus-5-6', usage: used, content: PRIVATE, ...over },
});
/** A call of 4 dollars. */
const four = (id: string, minute: string): object => call(id, minute, usage([M, 0, 0, 0, 0]));
/** A session's word on the others that it comes from. */
const derived = (...sessions: (readonly [string, string])[]): object => ({
  type: 'derived-from',
  sessions: sessions.map(([id, via]) => ({ id, via })),
});
const user = (id: string, minute: string, content: unknown): object => ({
  type: 'user',
  uuid: `user-${id}`,
  timestamp: at(minute),
  message: { content },
});
const cut = (id: string, minute: string): object => ({
  type: 'system',
  subtype: 'compact_boundary',
  uuid: `cut-${id}`,
  timestamp: at(minute),
});

/** A compaction call: what was sent, a step between, and what came. */
const compaction = (id: string, minute: string, runs: object[], used?: object): object[] => [
  {
    uuid: `sent-${id}`,
    timestamp: at(minute),
    attachment: { sent: { model: 'claude-opus-5-6', from: { runs }, text: PRIVATE } },
  },
  { uuid: `step-${id}`, parentUuid: `sent-${id}`, timestamp: at(minute) },
  {
    uuid: `came-${id}`,
    parentUuid: `step-${id}`,
    timestamp: at(minute),
    attachment: { came: { requestId: `request-${id}`, usage: used } },
  },
];

const lines = (rows: readonly object[]): string =>
  rows.map((row) => `${JSON.stringify(row)}\n`).join('');

async function runFor(
  session: string,
  files: Record<string, string>,
  ...flags: string[]
): Promise<CommandResult> {
  const seed = Object.entries(files).map(([file, text]): [string, string] => [
    `${PROJECT}/${file}`,
    text,
  ]);
  const argv = [session, '--project', PROJECT, ...flags];
  return runSessionCost({ argv, fs: harness(seed).fs });
}

const run = async (files: Record<string, string>, ...flags: string[]): Promise<CommandResult> =>
  runFor(SESSION, files, ...flags);

const sumOf = async (files: Record<string, string>, ...flags: string[]): Promise<string> =>
  (await run(files, ...flags)).output.find((line) => line.startsWith('Sum: ')) ?? 'no sum';

const starterCalls = [
  call('a1', '10', usage([M, 0, 0, 0, 0])),
  call('a2', '11', usage([0, 0, M, 0, 0])),
];
const tree = {
  [`${SESSION}.jsonl`]: lines([
    user('m', '00', PRIVATE),
    // One call in two rows: the last usage counts. $4 + $20 = $24.
    call('m1', '01', usage([M, 0, 0, 0, 1])),
    call('m1', '02', usage([M, 0, 0, 0, M])),
    // $8 + $0.20 = $8.20.
    call('m2', '03', usage([0, M, 0, M, 0])),
    cut('m', '04'),
  ]),
  // $4 + $5 = $9, and $0.20 of its compaction. The brief has five characters, one of them of two units.
  [`${SUBAGENTS}/agent-a01.jsonl`]: lines([
    user('a', '09', [
      { type: 'text', text: 'go 🌍' },
      { type: 'text', text: '!' },
    ]),
    ...starterCalls,
    cut('a', '12'),
  ]),
  [`${SUBAGENTS}/agent-a01.meta.json`]: JSON.stringify({ agentType: 'builder', name: PRIVATE }),
  // A fork: it repeats two calls of whoever started it, and has one of its own, of $20.
  [`${SUBAGENTS}/agent-f01.jsonl`]: lines([
    user('a', '09', PRIVATE),
    ...starterCalls,
    user('f', '20', 'four'),
    call('f1', '21', usage([0, 0, 0, 0, M])),
  ]),
  [`${SUBAGENTS}/agent-f01.meta.json`]: JSON.stringify({
    agentType: 'fork',
    isFork: true,
    parentAgentId: 'a01',
  }),
  // A workflow's agent, which starts first. $4.
  [`${SUBAGENTS}/workflows/wf_1/agent-w01.jsonl`]: lines([
    user('w', '05', 'work'),
    call('w1', '06', usage([M, 0, 0, 0, 0])),
  ]),
  [`${SUBAGENTS}/workflows/wf_1/agent-w01.meta.json`]: JSON.stringify({ agentType: 'reader' }),
  [`${SUBAGENTS}/model-calls/calls.jsonl.record`]: lines([
    ...compaction('c1', '04', [{ agentId: 'model-calls' }, {}], usage([M, 0, 0, 0, 0])),
    ...compaction('c2', '12', [{ agentId: 'a01' }], usage([0, 0, 0, M, 0])),
    ...compaction('c3', '30', [{ agentId: 'model-calls' }], usage([0, 0, 0, 0, M])),
    ...compaction('c4', '31', [{}]),
  ]),
};

describe('session-cost', () => {
  it('counts each call once, for the main session or the first agent that has it', async () => {
    const { exitCode, output } = await run(tree);

    expect(exitCode).toBe(0);
    // Main: $24 + $8.20 + $4 of its compaction = $36.20. Agents: $4 + $9.20 + $20 = $33.20.
    expect(output.slice(2, 15)).toEqual([
      'Main session: 2 turns, context cut 1 time, at least $36.20, without 1 call with no usage',
      '  claude-opus-5-6: input 2,000,000, cache write 1h 1,000,000, cache write 5m 0, cache read 1,000,000, output 1,000,000',
      '',
      'Agents, in the order of their starts:',
      `  w01  reader  workflow wf_1  ${at('05')} to ${at('06')}  1 turn  brief of 4 characters  context cut 0 times  $4.00`,
      `  a01  builder  ${at('09')} to ${at('11')}  2 turns  brief of 5 characters  context cut 1 time  $9.20`,
      `  f01  fork  ${at('20')} to ${at('21')}  1 turn  brief of 4 characters  context cut 0 times  $20.00`,
      '',
      'Agents together: 3 agents, 4 turns, $33.20',
      'Compaction calls that name nobody: 1, $20.00',
      'Sum: at least $89.40, without 1 call with no usage',
      '',
      'What this is, and what it lacks:',
    ]);
    expect(output).toContain(`- So far: the last row counted is of ${at('31')}.`);
  });

  it('counts a call that two agents have for the one that started first', async () => {
    const shared = call('s1', '40', usage([M, 0, 0, 0, 0]));
    const { output } = await run({
      [`${SESSION}.jsonl`]: '',
      [`${SUBAGENTS}/agent-a01.jsonl`]: lines([user('late', '39', 'late'), shared]),
      [`${SUBAGENTS}/agent-b01.jsonl`]: lines([user('early', '38', 'early'), shared]),
    });

    expect(output.filter((line) => line.startsWith('  ')).map((line) => line.slice(-5))).toEqual([
      '$4.00',
      '$0.00',
    ]);
    expect(output).toContain('Sum: $4.00');
  });

  it('counts only what lies in the window, its start in it and its end not', async () => {
    const { output } = await run(tree, '--from', at('03'), '--until', '2027-01-04T11:10:00+01:00');

    // Main: $8.20 + $4 of its compaction. Of the agents only w01 has a call, and a01 only its brief.
    expect(output).toContain('Main session: 1 turn, context cut 1 time, $12.20');
    expect(output).toContain('Agents together: 2 agents, 1 turn, $4.00');
    expect(output).toContain('Compaction calls that name nobody: 0, $0.00');
    expect(output).toContain('Sum: $16.20');
  });

  describe('of a session that goes on from another', () => {
    const copied = [user('e', '00', 'x'), four('e1', '01'), cut('e', '02')];
    const own = call('m1', '03', usage([0, 0, 0, 0, M]));
    const continued = { type: 'continued-in', continuedInSessionId: SESSION };

    it.each(['fork', 'branch', 'resume'])('leaves out what was copied: %s', async (via) => {
      const main = lines([...copied, derived([EARLIER, via]), own]);
      const files = { [`${SESSION}.jsonl`]: main };

      const { output } = await run({
        ...files,
        [`${EARLIER}.jsonl`]: lines([...copied, continued]),
      });
      expect(output).toContain('Sum: $20.00');
      expect(output).toContain('Main session: 1 turn, context cut 0 times, $20.00');
      expect(output).toContain(
        `- It comes from session ${EARLIER} (${via}), whose own calls are counted apart.`,
      );

      const missing = await run(files);
      expect(missing).toMatchObject({ exitCode: 2, output: [] });
      expect(missing.errors.join('\n')).toContain('goes on from another, whose file is not in');
    });

    it.each([
      { name: 'no list', row: lines([{ type: 'derived-from', sessions: null }]) },
      { name: 'a way that is not known', row: lines([derived([EARLIER, 'teleport'])]) },
      { name: 'an id that is no name', row: lines([derived([PRIVATE, 'fork'])]) },
      { name: 'a line cut short', row: `{"type":"derived-from","sessions":[{"id":"${PRIVATE}\n` },
    ])('gives no figure where it cannot read from which: $name', async ({ row }) => {
      const { exitCode, output, errors } = await run({
        [`${SESSION}.jsonl`]: lines(copied) + row + lines([own]),
        [`${EARLIER}.jsonl`]: lines(copied),
      });

      expect({ exitCode, output }).toEqual({ exitCode: 2, output: [] });
      expect(errors.join('\n')).toContain('in a way that cannot be read');
      expect(errors.join('\n')).not.toContain('PRIVATE');
    });

    it.each([
      { name: 'names none', rows: [] },
      { name: 'names only itself', rows: [derived([SESSION, 'compact'])] },
    ])('says so where only the other session names it, and it $name', async ({ rows }) => {
      const { output } = await run({
        [`${SESSION}.jsonl`]: lines([...copied, ...rows, own]),
        [`${EARLIER}.jsonl`]: lines([...copied, continued]),
      });

      expect(output).toContain(
        `- Session ${EARLIER} says that this one goes on from it, and this one does not. Calls copied from it may be in this sum. Its agents' files were not read, and may hold calls of this session that are not in this sum.`,
      );
      expect(output).toContain('Sum: $24.00, and may hold calls copied from another session');
    });

    it.each(['resume', 'compact'])(
      "counts an agent's call for the session that its row names: %s",
      async (via) => {
        const agent = `${EARLIER}/subagents/agent-a01`;
        const later = { sessionId: SESSION };
        const files = {
          [`${EARLIER}.jsonl`]: lines(copied),
          [`${SESSION}.jsonl`]: lines([derived([EARLIER, via])]),
          [`${agent}.meta.json`]: JSON.stringify({ agentType: 'builder' }),
          [`${agent}.jsonl`]: lines([
            user('a', '05', 'go'),
            { ...four('a1', '06'), sessionId: EARLIER },
            // A row that names no session is of the one whose folder holds the file.
            four('a2', '07'),
            { ...user('b', '08', 'go on'), ...later },
            // One call in two rows.
            { ...call('a3', '09', usage([0, 0, 0, 0, M])), ...later },
            { ...call('a3', '10', usage([0, 0, 0, 0, M])), ...later },
          ]),
          // This one was not carried on.
          [`${EARLIER}/subagents/agent-b01.jsonl`]: lines([four('b1', '04')]),
        };

        const { output } = await run(files);
        expect(output).toContain(
          `  a01  builder  ${at('08')} to ${at('10')}  1 turn  brief in another session  context cut 0 times  $20.00`,
        );
        expect(output).toContain('Agents together: 1 agent, 1 turn, $20.00');
        expect(output).toContain(
          `- Calls of its agents that stand in the files of session ${EARLIER}, and are in this sum: 1.`,
        );

        const earlier = await runFor(EARLIER, files);
        // Its own call of 4 dollars, two of the first agent and one of the second.
        expect(earlier.output).toContain('Sum: $16.00');
        expect(earlier.output).toContain(
          `- Calls in its agents' files that belong to session ${SESSION}, and are not in this sum: 1.`,
        );

        // A call is of the time of its first row, so neither print names it after that.
        for (const session of [SESSION, EARLIER]) {
          const after = await runFor(session, files, '--from', at('10'));
          expect(after.output.join('\n')).not.toContain('in this sum: ');
        }
      },
    );

    it('gives the size of a brief of its own, whichever folder holds the file', async () => {
      const { output } = await run({
        [`${EARLIER}.jsonl`]: '',
        [`${SESSION}.jsonl`]: lines([derived([EARLIER, 'resume'])]),
        [`${EARLIER}/subagents/agent-a01.jsonl`]: lines([
          { ...user('a', '05', 'go on'), sessionId: SESSION },
          { ...four('a1', '06'), sessionId: SESSION },
        ]),
      });

      expect(output).toContain(
        `  a01  type-not-known  ${at('05')} to ${at('06')}  1 turn  brief of 5 characters  context cut 0 times  $4.00`,
      );
    });
  });

  const one = usage([M, 0, 0, 0, 0]);
  const record = `${SUBAGENTS}/model-calls/calls.jsonl.record`;
  it.each<{ name: string; files: Record<string, string>; flags?: string[]; sum: string }>([
    {
      name: 'a copied call is known by its ids where its row has a new uuid',
      files: {
        [`${SESSION}.jsonl`]: lines([
          { ...four('e1', '01'), uuid: 'new' },
          derived([EARLIER, 'fork']),
        ]),
        [`${EARLIER}.jsonl`]: lines([four('e1', '01')]),
      },
      sum: 'Sum: $0.00',
    },
    {
      name: 'a copied call may be in the sum where a row of the earlier session cannot be read',
      files: {
        [`${SESSION}.jsonl`]: lines([four('e1', '01'), derived([EARLIER, 'fork'])]),
        [`${EARLIER}.jsonl`]: lines([four('e1', '01')]).slice(0, -9),
      },
      sum: 'Sum: $4.00, without 1 row that could not be read, and may hold calls copied from another session',
    },
    {
      name: 'a fork of the main session has neither its calls nor those copied into it',
      files: {
        [`${SESSION}.jsonl`]: lines([
          four('e1', '01'),
          derived([EARLIER, 'resume']),
          four('m1', '02'),
        ]),
        [`${EARLIER}.jsonl`]: lines([four('e1', '01')]),
        [`${SUBAGENTS}/agent-f01.meta.json`]: JSON.stringify({ agentType: 'fork', isFork: true }),
        [`${SUBAGENTS}/agent-f01.jsonl`]: lines([
          four('e1', '01'),
          four('m1', '02'),
          four('f1', '03'),
        ]),
      },
      sum: 'Sum: $8.00',
    },
    {
      name: 'the last word on where a session comes from counts',
      files: {
        [`${SESSION}.jsonl`]: lines([
          derived([SESSION, 'compact']),
          four('e1', '01'),
          derived([SESSION, 'compact'], [EARLIER, 'fork']),
        ]),
        [`${EARLIER}.jsonl`]: lines([four('e1', '01')]),
      },
      sum: 'Sum: $0.00',
    },
    {
      name: 'a call keeps its usage where its last row has none',
      files: { [`${SESSION}.jsonl`]: lines([four('m1', '01'), call('m1', '02', undefined)]) },
      sum: 'Sum: $4.00',
    },
    {
      name: 'a call is of the time of its first row',
      files: { [`${SESSION}.jsonl`]: lines([four('m1', '01'), four('m1', '09')]) },
      flags: ['--until', at('05')],
      sum: 'Sum: $4.00',
    },
    {
      name: 'a compaction of an agent that has no file is in the sum',
      files: {
        [`${SESSION}.jsonl`]: '',
        [record]: lines(compaction('c1', '04', [{ agentId: 'gone' }], one)),
      },
      sum: 'Sum: $4.00',
    },
    {
      name: 'a compaction that is answered twice counts once',
      files: {
        [`${SESSION}.jsonl`]: '',
        [record]: lines([
          ...compaction('c1', '04', [{}], one),
          ...compaction('c1', '04', [{}]).slice(-1),
        ]),
      },
      sum: 'Sum: $4.00',
    },
    {
      name: 'an answer to nothing that was sent is not counted, and is named',
      files: {
        [`${SESSION}.jsonl`]: '',
        [record]: lines(compaction('c1', '04', [{}], one).slice(-1)),
      },
      sum: 'Sum: at least $0.00, without 1 row that could not be read',
    },
    {
      name: 'a compaction that was broken off has no usage',
      files: {
        [`${SESSION}.jsonl`]: '',
        [record]: lines([
          ...compaction('c1', '04', [{}]).slice(0, 2),
          {
            uuid: 'came-c1',
            parentUuid: 'step-c1',
            timestamp: at('04'),
            attachment: { came: { isAborted: true } },
          },
        ]),
      },
      sum: 'Sum: at least $0.00, without 1 call with no usage',
    },
    {
      name: 'a part of an unknown type is not counted, and is named',
      files: {
        [`${SESSION}.jsonl`]: lines([
          call('m1', '01', { ...one, iterations: [{ type: 'invented', ...one }] }),
        ]),
      },
      sum: 'Sum: at least $0.00, without 1 row that could not be read',
    },
    {
      name: 'a cache write that does not tell its kind has no price',
      files: {
        [`${SESSION}.jsonl`]: lines([
          call('m1', '01', { ...usage([0, 0, M, 0, 0]), cache_creation_input_tokens: M + 7 }),
        ]),
      },
      sum: 'Sum: at least $5.00, without 7 tokens of claude-opus-5-6 that have no price',
    },
    {
      name: 'an agent that was started and has no file is missed, and a teammate is not',
      files: {
        [`${SESSION}.jsonl`]: lines([
          { ...user('t1', '01', 'x'), toolUseResult: { agentId: 'a01', status: 'async_launched' } },
          { ...user('t2', '02', 'x'), toolUseResult: { agentId: 'b01', status: 'completed' } },
          {
            ...user('t3', '03', 'x'),
            toolUseResult: { agentId: 'c@d', status: 'teammate_spawned' },
          },
        ]),
        [`${SUBAGENTS}/agent-b01.jsonl`]: lines([four('b1', '02')]),
      },
      sum: 'Sum: at least $4.00, without 1 agent with no file',
    },
    {
      name: 'what costs more than the standard price is named',
      files: {
        [`${SESSION}.jsonl`]: lines([
          call('m1', '01', { ...one, speed: 'fast' }),
          call('m2', '02', { ...one, inference_geo: 'us' }),
          call('m3', '03', { ...one, speed: 'standard', inference_geo: 'global' }),
          call('m4', '04', { ...one, server_tool_use: { web_search_requests: 3 } }),
        ]),
      },
      sum: 'Sum: at least $16.00, without the extra price of 2 calls (fast or US-only), the price of 3 web searches',
    },
  ])('$name', async ({ files, flags = [], sum }) => {
    expect(await sumOf(files, ...flags)).toBe(sum);
  });

  it('says in every count what is not in it', async () => {
    const { output } = await run({ [`${SESSION}.jsonl`]: '' });

    expect(output).toContain('Sum: $0.00');
    expect(output).toContain(
      '- Earlier sessions, teammates and sessions that this one started are not in this sum.',
    );
  });

  it('says what it could not count, and prints no text of a transcript', async () => {
    const advised = {
      ...usage([9, 9, 9, 9, 9]),
      iterations: [
        { type: 'message', ...usage([M, 0, 0, 0, 0]) },
        { type: 'advisor_message', model: 'invented-1', ...usage([0, 0, 0, 0, 7]) },
      ],
    };
    const { output } = await run({
      [`${SESSION}.jsonl`]:
        lines([
          call('m1', '01', advised),
          call('m2', '02', undefined),
          call('m3', '03', undefined, { model: '<synthetic>' }),
          call('m4', '04', { input_tokens: -5 }),
          call('m5', '05', undefined, { model: PRIVATE }),
        ]) + `{"text":"${PRIVATE}`,
    });

    expect(output).toContain(
      'Main session: 2 turns, context cut 0 times, at least $4.00, without 7 tokens of invented-1 that have no price, 1 call with no usage',
    );
    expect(output).toContain(
      'Sum: at least $4.00, without 7 tokens of invented-1 that have no price, 1 call with no usage, 3 rows that could not be read',
    );
    expect(output).toContain(
      '  invented-1: input 0, cache write 1h 0, cache write 5m 0, cache read 0, output 7',
    );
    expect(output).toContain(
      `- Rows that could not be read, and are not counted: 3 (${SESSION}.jsonl row 4; ${SESSION}.jsonl row 5; ${SESSION}.jsonl row 6).`,
    );
    expect(output.join('\n')).not.toContain('PRIVATE');
  });

  it('prints no name of a file or a folder that is no name of the platform', async () => {
    const { output } = await run({
      [`${SESSION}.jsonl`]: '',
      [`${SUBAGENTS}/workflows/${PRIVATE}/agent-a01.jsonl`]: lines([four('a1', '01')]),
    });
    expect(output).toContain('Sum: $4.00');
    expect(output.join('\n')).not.toContain('PRIVATE');

    expect(await run({ [`${SESSION} ${PRIVATE}.jsonl`]: '' })).toEqual({
      exitCode: 2,
      output: [],
      errors: ['no-count: 0 transcripts in the folder have an id that starts so.'],
    });
  });

  it('gives no figure where the start of an id is of two sessions', async () => {
    const files = { [`${SESSION}.jsonl`]: '', [`${EARLIER}.jsonl`]: '' };

    expect(await runFor(SESSION.slice(0, 8), files)).toEqual({
      exitCode: 2,
      output: [],
      errors: ['no-count: 2 transcripts in the folder have an id that starts so.'],
    });
  });

  it('names a file that fails to read, and no folder', async () => {
    const seams = harness([[`${PROJECT}/${SESSION}.jsonl`, '']]);
    seams.unreadable.add(`${PROJECT}/${SESSION}.jsonl`);
    const argv = [SESSION.slice(0, 8), '--project', PROJECT];

    expect(await runSessionCost({ argv, fs: seams.fs })).toEqual({
      exitCode: 2,
      output: [],
      errors: [`no-count: ${SESSION}.jsonl could not be read after row 0 (EIO).`],
    });
  });

  it.each([
    { argv: [] },
    { argv: [SESSION] },
    { argv: ['../x', '--project', PROJECT] },
    { argv: [SESSION, '--project', PROJECT, '--from', 'yesterday'] },
    { argv: [SESSION, '--project', PROJECT, '--from', at('09'), '--until', at('01')] },
  ])('answers a wrong call with how it is called: $argv', async ({ argv }) => {
    const { exitCode, errors } = await runSessionCost({ argv, fs: harness([]).fs });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toContain('Usage: ');
  });
});
