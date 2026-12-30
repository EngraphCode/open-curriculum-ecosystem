import { err, ok, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { measureSubagents, overLimits, type SubagentMeasure } from './measure.js';
import {
  answered,
  at,
  called,
  computerWith,
  endedTurn,
  FOLDER,
  lines,
  notice,
  noticeText,
  type Row,
  said,
  SESSION,
} from './test-helpers/session-files.js';

/** Measure a session at a time of day, given its own rows and the files beside its agents. */
function measure(
  clock: string,
  agents: Readonly<Record<string, readonly Row[]>>,
  main: readonly Row[] = [],
  others: Readonly<Record<string, string>> = {},
): Result<readonly SubagentMeasure[], string> {
  const files = new Map([
    [SESSION, lines(main)],
    ...Object.entries(agents).map(
      ([id, rows]) => [`${FOLDER}/agent-${id}.jsonl`, lines(rows)] as const,
    ),
    ...Object.entries(others).map(([name, text]) => [`${FOLDER}/${name}`, text] as const),
  ]);
  return measureSubagents(SESSION, computerWith(files, clock));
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
    expect(measure('10:12', { a1: rows })).toMatchObject({
      value: [{ id: 'a1', isRunning: true, minutes: 12, turns: 2, silentMinutes: 9 }],
    });
  });

  it('gives the label that its job was started with', () => {
    const meta = { 'agent-a1.meta.json': '{"description":"Mend the page"}' };
    expect(measure('10:01', { a1: [said('10:00')] }, [], meta)).toMatchObject({
      value: [{ label: 'Mend the page' }],
    });
  });

  it('leaves out the agents of a workflow', () => {
    const inWorkflow = { 'workflows/w1/agent-a2.jsonl': lines([said('09:00')]) };
    expect(measure('10:01', { a1: [said('10:00')] }, [], inWorkflow)).toMatchObject({
      value: [{ id: 'a1' }],
    });
  });

  it('gives the call that it is in, how long, and its first 120 characters', () => {
    const command = `until test -f done; do\n  sleep 5; done; ${'x'.repeat(200)}`;
    const rows = [said('10:00'), called('10:01', 't1', 'Bash', { command })];
    const text = `Bash until test -f done; do sleep 5; done; ${'x'.repeat(200)}`.slice(0, 120);
    expect(measure('12:01', { a1: rows })).toMatchObject({
      value: [{ openCall: { minutes: 120, text } }],
    });
  });

  it('passes over half a row at the end of a file that is being written', () => {
    const half = { 'agent-a1.jsonl': `${lines([said('10:00')])}\n{"type":"assis` };
    expect(measure('10:01', {}, [], half)).toMatchObject({ value: [{ id: 'a1', turns: 0 }] });
  });
});

/** The transcript of the agent a1 with so many rows in a form that nobody knows. */
const unknown = (rows: number): Readonly<Record<string, string>> => ({
  'agent-a1.jsonl': lines(Array.from({ length: rows }, () => ({ kind: 'turn', when: 1 }))),
});

describe('a transcript whose rows are in no known form', () => {
  it('is named, and hides no agent in silence', () => {
    const measured = measure('10:01', { b2: [said('10:00')] }, [], unknown(20));
    expect(measured.ok ? undefined : measured.error).toContain(`${FOLDER}/agent-a1.jsonl`);
  });

  it('is waited for while it has fewer than 20 lines, as one that has just begun', () => {
    expect(measure('10:01', {}, [], unknown(19))).toEqual(ok([]));
  });
});

describe('whether a subagent has ended', () => {
  it('has ended when its report was taken', () => {
    expect(measure('11:00', { a1: [said('10:00'), ...HANDED_BACK] })).toMatchObject({
      value: [{ isRunning: false, minutes: 5 }],
    });
  });

  it('runs on when its report was refused', () => {
    const rows = [
      said('10:00'),
      called('10:05', 't1', 'SubagentHandback'),
      answered('10:05', 't1-SubagentHandback', '{"success":false}'),
    ];
    expect(measure('11:00', { a1: rows })).toMatchObject({ value: [{ isRunning: true }] });
  });

  it.each([
    ['completed', 'finished'],
    ['killed', 'was stopped'],
    ['failed', 'failed: an error of the service'],
  ])('has ended when the host says %s, and that it %s', (status, summary) => {
    const rows = [said('10:00'), endedTurn('10:05', 't1')];
    expect(measure('11:00', { a1: rows }, [notice('10:05', status, summary)])).toMatchObject({
      value: [{ isRunning: false }],
    });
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
    expect(measure('11:00', agents)).toMatchObject({
      value: [
        { id: 'a1', isRunning: false },
        { id: 'a2', isRunning: true },
      ],
    });
  });

  it('still runs when its turn ended and nobody said that it finished', () => {
    const rows = [said('10:00'), endedTurn('10:05', 't1')];
    expect(measure('15:00', { a1: rows })).toMatchObject({
      value: [{ isRunning: true, minutes: 300, silentMinutes: 295 }],
    });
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
    expect(measure('15:00', { a1: rows }, main)).toMatchObject({
      value: [
        { isRunning: true, silentMinutes: 297, openCall: undefined, lastStarted: 'Bash watch-it' },
      ],
    });
  });

  it('takes no word of an end from what a tool printed', () => {
    const printed = answered('10:06', 'x', noticeText('completed', 'finished'));
    const rows = [said('10:00'), endedTurn('10:05', 't1')];
    expect(measure('11:00', { a1: rows }, [printed])).toMatchObject({
      value: [{ isRunning: true }],
    });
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
    expect(measure('12:10', { a1: rows })).toMatchObject({
      value: [{ isRunning: true, minutes: 10, turns: 1 }],
    });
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
    expect(measure('10:20', { a1: rows }, main)).toMatchObject({
      value: [{ isRunning: true, minutes: 13 }],
    });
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
    expect(measure('10:40', { a1: rows })).toMatchObject({ value: [{ minutes: 40, turns: 2 }] });
  });
});

describe('the session that is measured', () => {
  it('has no agents before it has started one', () => {
    expect(measure('10:00', {})).toEqual(ok([]));
  });

  it('is named where its transcript cannot be read', () => {
    const none = computerWith(new Map(), '10:00');
    expect(measureSubagents(SESSION, none)).toEqual(
      err(`the session's transcript cannot be read: ${SESSION}`),
    );
  });
});

const agent = (id: string, minutes: number, turns: number, isRunning = true): SubagentMeasure => ({
  id,
  label: undefined,
  type: 'reviewer',
  starter: undefined,
  isRunning,
  startedAt: 0,
  minutes,
  turns,
  silentMinutes: 0,
  openCall: undefined,
  lastStarted: undefined,
});

describe('the agents over the limits', () => {
  it('are those that run and have passed either one', () => {
    const agents = [
      agent('at both', 15, 15),
      agent('long', 16, 1),
      agent('many turns', 1, 16),
      agent('ended', 99, 99, false),
    ];
    expect(overLimits(agents).map(({ id }) => id)).toEqual(['long', 'many turns']);
  });
});
