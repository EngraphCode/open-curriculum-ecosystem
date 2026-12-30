import { describe, expect, it } from 'vitest';

import { measureSubagents, type SubagentMeasure } from './measure.js';
import {
  answered,
  called,
  computerWith,
  endedTurn,
  FOLDER,
  lines,
  notice,
  type Row,
  said,
  SESSION,
} from './test-helpers/session-files.js';

const WAITING = [said('10:00'), endedTurn('10:05', 't1')];

const SUCCESS = JSON.stringify({
  message: 'Successfully stopped task: a1 (Job)',
  task_id: 'a1',
  task_type: 'local_agent',
  command: 'Job',
});

/** The rows of whoever stopped the agent a1, with the answer to that call. */
const stopping = (answer = SUCCESS): readonly Row[] => [
  called('10:20', 's1', 'TaskStop', { task_id: 'a1' }),
  answered('10:20', 's1-TaskStop', answer),
];

/** The agent a1 an hour after its start. */
function measured(
  main: readonly Row[],
  {
    rows = WAITING,
    meta = {},
    parent = [],
  }: Partial<Record<'rows' | 'parent', readonly Row[]>> & {
    readonly meta?: Readonly<Record<string, unknown>>;
  } = {},
): SubagentMeasure | undefined {
  const files = new Map([
    [SESSION, lines(main)],
    [`${FOLDER}/agent-a1.jsonl`, lines(rows)],
    [`${FOLDER}/agent-a1.meta.json`, JSON.stringify(meta)],
    [`${FOLDER}/agent-b2.jsonl`, lines(parent)],
  ]);
  const all = measureSubagents(SESSION, computerWith(files, '11:00'));
  return all.ok ? all.value.find(({ id }) => id === 'a1') : undefined;
}

/** Whether the agent a1 runs an hour after its start. */
const isRunning = (...given: Parameters<typeof measured>): boolean | undefined =>
  measured(...given)?.isRunning;

describe('a subagent that waited and was stopped', () => {
  it('has ended by the answer to the call that stopped it', () => {
    expect(isRunning([])).toBe(true);
    expect(isRunning(stopping())).toBe(false);
  });

  it('has ended also where the subagent that started it stopped it', () => {
    const parent = [said('09:59'), ...stopping()];

    expect(isRunning([], { parent, meta: { parentAgentId: 'b2' } })).toBe(false);
  });

  it('runs again after a message that came later', () => {
    const rows = [...WAITING, said('10:30', 'coordinator'), endedTurn('10:31', 't2')];

    expect(isRunning(stopping(), { rows })).toBe(true);
  });

  it.each([
    ['refused', '<tool_use_error>Task a1 is not running (status: completed)</tool_use_error>'],
    ['about another task', SUCCESS.replaceAll('a1', 'c3')],
  ])('runs on where the answer was %s', (_, answer) => {
    expect(isRunning(stopping(answer))).toBe(true);
  });

  it('runs on where another tool only printed such an answer', () => {
    const printed = [called('10:20', 's1', 'Bash'), answered('10:20', 's1-Bash', SUCCESS)];

    expect(isRunning(printed)).toBe(true);
  });
});

const INTERRUPTED = '[Request interrupted by user]';

const text = (words: string): Row => ({ type: 'text', text: words });

/** A row of the agent's own, a few milliseconds after the host's notice that it was killed. */
const justAfter = (content: string | readonly Row[]): Row => ({
  ...said('10:05'),
  timestamp: '2000-01-01T10:05:00.004Z',
  message: { role: 'user', content },
});

describe('a subagent that a person stopped in the interface', () => {
  const killed = [notice('10:05', 'killed', 'was stopped')];

  it.each([
    ['a text block', [text(INTERRUPTED)]],
    ['a text block, in a call', [text('[Request interrupted by user for tool use]')]],
    ['a string', INTERRUPTED],
  ])('has ended, though the host writes of the interrupt after its notice: %s', (_, content) => {
    expect(isRunning(killed, { rows: [...WAITING, justAfter(content)] })).toBe(false);
  });

  it('is in a new run after a message that came later', () => {
    const rows = [
      ...WAITING,
      justAfter([text(INTERRUPTED)]),
      said('10:30', 'coordinator'),
      endedTurn('10:31', 't2'),
    ];

    expect(measured(killed, { rows })).toMatchObject({ isRunning: true, minutes: 30, turns: 1 });
  });

  it.each([
    ['in a longer text', `Why does it say ${INTERRUPTED}?`],
    ['in a block beside another', [text(INTERRUPTED), text('What is this?')]],
  ])('is started again by a message that only quotes those words %s', (_, content) => {
    expect(isRunning(killed, { rows: [...WAITING, justAfter(content)] })).toBe(true);
  });
});

describe('what the file beside a transcript says', () => {
  it.each(['finished', 'stoppedByUser'])('is no sign of an end: %s', (sign) => {
    expect(isRunning([], { meta: { agentType: 'reviewer', [sign]: true } })).toBe(true);
  });
});
