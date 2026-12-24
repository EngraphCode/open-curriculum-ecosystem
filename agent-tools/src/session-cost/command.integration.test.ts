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

async function run(files: Record<string, string>, ...flags: string[]): Promise<CommandResult> {
  const seed = Object.entries(files).map(([file, text]): [string, string] => [
    `${PROJECT}/${file}`,
    text,
  ]);
  const argv = [SESSION, '--project', PROJECT, ...flags];
  return runSessionCost({ argv, cwd: '/invented', fs: harness(seed).fs });
}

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
      'Main session: 2 turns, context cut 1 time, $36.20',
      '  claude-opus-5-6: input 2,000,000, cache write 1h 1,000,000, cache write 5m 0, cache read 1,000,000, output 1,000,000',
      '',
      'Agents, in the order of their starts:',
      `  w01  reader  workflow wf_1  ${at('05')} to ${at('06')}  1 turn  brief of 4 characters  context cut 0 times  $4.00`,
      `  a01  builder  ${at('09')} to ${at('11')}  2 turns  brief of 5 characters  context cut 1 time  $9.20`,
      `  f01  fork  ${at('20')} to ${at('21')}  1 turn  brief of 4 characters  context cut 0 times  $20.00`,
      '',
      'Agents together: 3 agents, 4 turns, $33.20',
      'Compaction calls that name nobody: 1, $20.00',
      'Sum: $89.40',
      '',
      'What this is, and what it lacks:',
    ]);
    expect(output).toContain('- Compaction calls with no usage: 1.');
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

  it('counts a session that goes on from another without the calls that were copied', async () => {
    const copied = [user('e', '00', 'x'), call('e1', '01', usage([M, 0, 0, 0, 0])), cut('e', '02')];
    const goesOn = { type: 'derived-from', sessions: [{ id: EARLIER, via: 'resume' }] };
    const own = call('m1', '03', usage([0, 0, 0, 0, M]));
    const files = { [`${SESSION}.jsonl`]: lines([...copied, goesOn, own]) };

    const whole = await run({ ...files, [`${EARLIER}.jsonl`]: lines(copied) });
    expect(whole.output).toContain('Main session: 1 turn, context cut 0 times, $20.00');

    const missing = await run(files);
    expect(missing).toMatchObject({ exitCode: 2, output: [] });
    expect(missing.errors.join('\n')).toContain('goes on from another, whose file is not in');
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
          call('m4', '04', { cache_creation_input_tokens: 5 }),
          call('m5', '05', undefined, { model: PRIVATE }),
        ]) + `{"text":"${PRIVATE}`,
    });

    expect(output).toContain(
      'Main session: 2 turns, context cut 0 times, $4.00 and tokens with no price',
    );
    expect(output).toContain('Sum: $4.00 and tokens with no price');
    expect(output).toContain(
      '  invented-1: input 0, cache write 1h 0, cache write 5m 0, cache read 0, output 7',
    );
    expect(output).toContain(
      `- Rows that could not be read, and are not counted: 3 (${SESSION}.jsonl row 4; ${SESSION}.jsonl row 5; ${SESSION}.jsonl row 6).`,
    );
    expect(output).toContain('- Calls with no usage, counted as turns and not in the money: 1.');
    expect(output.join('\n')).not.toContain('PRIVATE');
  });

  it('names a file that fails to read, and no folder', async () => {
    const seams = harness([[`${PROJECT}/${SESSION}.jsonl`, '']]);
    seams.unreadable.add(`${PROJECT}/${SESSION}.jsonl`);
    const argv = [SESSION.slice(0, 8), '--project', PROJECT];

    expect(await runSessionCost({ argv, cwd: '/invented', fs: seams.fs })).toEqual({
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
  ])('answers a wrong call with how it is called: $argv', async ({ argv }) => {
    const { exitCode, errors } = await runSessionCost({ argv, cwd: '/', fs: harness([]).fs });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toContain('Usage: ');
  });
});
