import { err } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { measureSubagents, overLimits, type SubagentMeasure } from './measure.js';

const SESSION = '/projects/work/s1.jsonl';
const FOLDER = '/projects/work/s1/subagents';

const at = (clock: string): string => `2000-01-01T${clock}:00.000Z`;

type Row = Readonly<Record<string, unknown>>;

const said = (clock: string, kind?: string): Row => ({
  type: 'user',
  timestamp: at(clock),
  origin: kind === undefined ? undefined : { kind },
  message: { content: 'some words' },
});

const called = (clock: string, turn: string, name: string, input: Row = {}): Row => ({
  type: 'assistant',
  timestamp: at(clock),
  message: { id: turn, content: [{ type: 'tool_use', id: `${turn}-${name}`, name, input }] },
});

const answered = (clock: string, call: string, text = 'done'): Row => ({
  type: 'user',
  timestamp: at(clock),
  message: {
    content: [{ type: 'tool_result', tool_use_id: call, content: [{ type: 'text', text }] }],
  },
});

const endedTurn = (clock: string, turn: string): Row => ({
  type: 'assistant',
  timestamp: at(clock),
  message: { id: turn, stop_reason: 'end_turn', content: [{ type: 'text', text: 'I wait.' }] },
});

const noticeText = (status: string, summary: string): string =>
  `<task-notification>\n<task-id>a1</task-id>\n<status>${status}</status>\n<summary>Agent "Job" ${summary}</summary>\n</task-notification>`;

const notice = (clock: string, status: string, summary: string): Row => ({
  type: 'queue-operation',
  operation: 'enqueue',
  timestamp: at(clock),
  content: noticeText(status, summary),
});

const lines = (rows: readonly Row[]): string => rows.map((row) => JSON.stringify(row)).join('\n');

/** Measure a session at a time of day, given its own rows and the files beside its agents. */
function measure(
  clock: string,
  agents: Readonly<Record<string, readonly Row[]>>,
  main: readonly Row[] = [],
  others: Readonly<Record<string, string>> = {},
): readonly SubagentMeasure[] {
  const files = new Map([
    [SESSION, lines(main)],
    ...Object.entries(agents).map(
      ([id, rows]) => [`${FOLDER}/agent-${id}.jsonl`, lines(rows)] as const,
    ),
    ...Object.entries(others).map(([name, text]) => [`${FOLDER}/${name}`, text] as const),
  ]);
  const measured = measureSubagents(SESSION, {
    now: () => new Date(at(clock)),
    readText: (path) => files.get(path),
    list: (folder) =>
      [...files.keys()]
        .filter((path) => path.startsWith(`${folder}/`))
        .map((path) => path.slice(folder.length + 1)),
  });
  return measured.ok ? measured.value : [];
}

const HANDED_BACK = [
  called('10:05', 't1', 'SubagentHandback'),
  answered('10:05', 't1-SubagentHandback', '{"success":true,"message":"Report delivered"}'),
];

describe('the measure of a subagent', () => {
  it('counts its minutes to now, and each turn once however many rows it has', () => {
    const rows = [
      said('10:00'),
      called('10:01', 't1', 'Read'),
      called('10:01', 't1', 'Bash'),
      answered('10:02', 't1-Read'),
      answered('10:02', 't1-Bash'),
      called('10:03', 't2', 'Read'),
    ];
    expect(measure('10:12', { a1: rows })).toMatchObject([
      { id: 'a1', isRunning: true, minutes: 12, turns: 2, silentMinutes: 9 },
    ]);
  });

  it('gives the label that its job was started with', () => {
    const meta = { 'agent-a1.meta.json': '{"description":"Mend the page"}' };
    expect(measure('10:01', { a1: [said('10:00')] }, [], meta)).toMatchObject([
      { label: 'Mend the page' },
    ]);
  });

  it('leaves out the agents of a workflow', () => {
    const inWorkflow = { 'workflows/w1/agent-a2.jsonl': lines([said('09:00')]) };
    expect(measure('10:01', { a1: [said('10:00')] }, [], inWorkflow).map(({ id }) => id)).toEqual([
      'a1',
    ]);
  });

  it('gives the call that it is in, how long, and its first 120 characters', () => {
    const command = `until test -f done; do\n  sleep 5; done; ${'x'.repeat(200)}`;
    const rows = [said('10:00'), called('10:01', 't1', 'Bash', { command })];
    const [agent] = measure('12:01', { a1: rows });
    expect(agent?.openCall?.minutes).toBe(120);
    expect(agent?.openCall?.text).toMatch(/^Bash until test -f done; do sleep 5; done; x+$/u);
    expect(agent?.openCall?.text).toHaveLength(120);
  });

  it('passes over half a row at the end of a file that is being written', () => {
    const half = { 'agent-a1.jsonl': `${lines([said('10:00')])}\n{"type":"assis` };
    expect(measure('10:01', {}, [], half)).toMatchObject([{ id: 'a1', turns: 0 }]);
  });
});

describe('whether a subagent has ended', () => {
  it('has ended when its report was taken', () => {
    expect(measure('11:00', { a1: [said('10:00'), ...HANDED_BACK] })).toMatchObject([
      { isRunning: false, minutes: 5 },
    ]);
  });

  it('runs on when its report was refused', () => {
    const rows = [
      said('10:00'),
      called('10:05', 't1', 'SubagentHandback'),
      answered('10:05', 't1-SubagentHandback', '{"success":false}'),
    ];
    expect(measure('11:00', { a1: rows })).toMatchObject([{ isRunning: true }]);
  });

  it.each([
    ['completed', 'finished'],
    ['killed', 'was stopped'],
    ['failed', 'failed: an error of the service'],
  ])('has ended when the host says %s, and that it %s', (status, summary) => {
    const rows = [said('10:00'), endedTurn('10:05', 't1')];
    expect(measure('11:00', { a1: rows }, [notice('10:05', status, summary)])).toMatchObject([
      { isRunning: false },
    ]);
  });

  it('has ended when the host says so to the agent that started it', () => {
    const starter = [
      said('10:00'),
      {
        ...said('10:06', 'task-notification'),
        message: { content: `A notice.\n${noticeText('completed', 'finished')}` },
      },
    ];
    const agents = { a1: [said('10:01'), endedTurn('10:05', 't1')], a2: starter };
    expect(measure('11:00', agents)).toMatchObject([
      { id: 'a1', isRunning: false },
      { id: 'a2', isRunning: true },
    ]);
  });

  it('still runs when its turn ended and nobody said that it finished', () => {
    const rows = [said('10:00'), endedTurn('10:05', 't1')];
    expect(measure('15:00', { a1: rows })).toMatchObject([
      { isRunning: true, minutes: 300, silentMinutes: 295 },
    ]);
  });

  it('still runs while it waits on its own background work, and says what it started', () => {
    const rows = [
      said('10:00'),
      called('10:01', 't1', 'Bash', { command: 'watch-it', run_in_background: true }),
      answered('10:01', 't1-Bash'),
      called('10:02', 't2', 'Read', { file_path: 'a.md' }),
      answered('10:02', 't2-Read'),
      endedTurn('10:03', 't3'),
    ];
    const main = [notice('10:03', 'completed', 'is waiting on its own background work')];
    expect(measure('15:00', { a1: rows }, main)).toMatchObject([
      { isRunning: true, silentMinutes: 297, openCall: undefined, lastStarted: 'Bash watch-it' },
    ]);
  });

  it('takes no word of an end from what a tool printed', () => {
    const printed = answered('10:06', 'x', noticeText('completed', 'finished'));
    const rows = [said('10:00'), endedTurn('10:05', 't1')];
    expect(measure('11:00', { a1: rows }, [printed])).toMatchObject([{ isRunning: true }]);
  });
});

describe('a subagent that is started again', () => {
  it('is counted from the message that started it again after its end', () => {
    const rows = [
      said('10:00'),
      ...HANDED_BACK,
      said('12:00', 'coordinator'),
      called('12:01', 't2', 'Read'),
    ];
    expect(measure('12:10', { a1: rows })).toMatchObject([
      { isRunning: true, minutes: 10, turns: 1 },
    ]);
  });

  it('is not ended by an old notice that is delivered late', () => {
    const rows = [
      said('10:00'),
      endedTurn('10:05', 't1'),
      said('10:07', 'human'),
      endedTurn('10:08', 't2'),
    ];
    const main = [
      notice('10:05', 'completed', 'finished'),
      {
        type: 'attachment',
        timestamp: at('10:09'),
        attachment: { prompt: noticeText('completed', 'finished') },
      },
    ];
    expect(measure('10:20', { a1: rows }, main)).toMatchObject([{ isRunning: true, minutes: 13 }]);
  });

  it('is counted from its beginning where a message only reached it as it worked or waited', () => {
    const rows = [
      said('10:00'),
      called('10:01', 't1', 'Read'),
      answered('10:01', 't1-Read'),
      said('10:02', 'coordinator'),
      endedTurn('10:03', 't2'),
      said('10:20', 'task-notification'),
    ];
    expect(measure('10:40', { a1: rows })).toMatchObject([{ minutes: 40, turns: 2 }]);
  });
});

describe('the session that is measured', () => {
  it('has no agents before it has started one', () => {
    expect(measure('10:00', {})).toEqual([]);
  });

  it('is named where its transcript cannot be read', () => {
    const none = { now: () => new Date(at('10:00')), readText: () => undefined, list: () => [] };
    expect(measureSubagents(SESSION, none)).toEqual(
      err(`the session's transcript cannot be read: ${SESSION}`),
    );
  });
});

const agent = (id: string, minutes: number, turns: number, isRunning = true): SubagentMeasure => ({
  id,
  label: undefined,
  isRunning,
  minutes,
  turns,
  silentMinutes: 0,
  openCall: undefined,
  lastStarted: undefined,
});

describe('the agents over the limits', () => {
  it('are those that run and have passed either one', () => {
    const agents = [
      agent('at both', 7, 3),
      agent('long', 8, 1),
      agent('many turns', 1, 4),
      agent('ended', 99, 99, false),
    ];
    expect(overLimits(agents, { minutes: 7, turns: 3 }).map(({ id }) => id)).toEqual([
      'long',
      'many turns',
    ]);
  });
});
