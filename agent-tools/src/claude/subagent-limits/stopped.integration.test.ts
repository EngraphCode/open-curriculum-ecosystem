import { describe, expect, it } from 'vitest';

import { measureSubagents } from './measure.js';
import {
  answered,
  called,
  computerWith,
  endedTurn,
  FOLDER,
  lines,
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

/** Whether the agent a1 runs an hour after its start. */
function isRunning(
  main: readonly Row[],
  {
    rows = WAITING,
    meta = {},
    parent = [],
  }: Partial<Record<'rows' | 'parent', readonly Row[]>> & {
    readonly meta?: Readonly<Record<string, unknown>>;
  } = {},
): boolean | undefined {
  const files = new Map([
    [SESSION, lines(main)],
    [`${FOLDER}/agent-a1.jsonl`, lines(rows)],
    [`${FOLDER}/agent-a1.meta.json`, JSON.stringify(meta)],
    [`${FOLDER}/agent-b2.jsonl`, lines(parent)],
  ]);
  const measured = measureSubagents(SESSION, computerWith(files, '11:00'));
  return measured.ok ? measured.value.find(({ id }) => id === 'a1')?.isRunning : undefined;
}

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

describe('what the file beside a transcript says', () => {
  it.each(['finished', 'stoppedByUser'])('is no sign of an end: %s', (sign) => {
    expect(isRunning([], { meta: { agentType: 'reviewer', [sign]: true } })).toBe(true);
  });
});
