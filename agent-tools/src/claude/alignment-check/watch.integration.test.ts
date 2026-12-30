import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { fakeComputer, INPUT } from './test-helpers/in-memory-computer.js';
import { runAlignmentCheck } from './run.js';
import { watchAlignmentCheck } from './watch.js';

const OTHER = { pid: 2, started: 'before' };

describe('watchAlignmentCheck', () => {
  it('ends with the report of a check that is due', async () => {
    const end = await watchAlignmentCheck(INPUT, fakeComputer().at('10:00'));
    expect(end.watched).toBe(true);
    expect(end.message).toContain('Verdict: aligned');
  });

  it('waits out the minimum wait from a check that the hook made', async () => {
    const { at, answers } = fakeComputer();
    await runAlignmentCheck(INPUT, at('10:00'));
    answers.set('git', ok('2000-01-01T10:30:00Z 2222 origin/main\n'));
    const ports = at('10:05');
    expect((await watchAlignmentCheck(INPUT, ports)).message).toContain('Verdict: aligned');
    expect(ports.now()).toStrictEqual(new Date('2000-01-01T11:05:00.000Z'));
  });

  it('ends after two quiet looks, a minimum wait apart', async () => {
    const { at } = fakeComputer();
    await runAlignmentCheck(INPUT, at('10:00'));
    const ports = at('10:00');
    const end = await watchAlignmentCheck(INPUT, ports);
    expect(end.message).toContain('two looks in a row');
    expect(end.message).toContain('Unpushed branches');
    expect(ports.now()).toStrictEqual(new Date('2000-01-01T12:00:00.000Z'));
  });

  it('ends with the line of a check that gave no report', async () => {
    const { at, answers } = fakeComputer();
    answers.set('claude', err('claude ran out of time'));
    const end = await watchAlignmentCheck(INPUT, at('10:00'));
    expect(end.message).toContain('claude ran out of time');
  });

  it('is refused while another one runs, and leaves that one its place', async () => {
    const { at } = fakeComputer();
    const inside: boolean[] = [];
    const first = at('10:00');
    await watchAlignmentCheck(INPUT, {
      ...first,
      self: OTHER,
      run: async (call) => {
        const second = { ...at('10:00'), isRunning: () => true };
        inside.push((await watchAlignmentCheck(INPUT, second)).watched);
        return first.run(call);
      },
    });
    expect(new Set(inside)).toStrictEqual(new Set([false]));
  });

  it('takes the place of one that was cut off', async () => {
    const { at, files } = fakeComputer();
    files.set(`${INPUT.checkout}/.claude/logs/alignment-check/watch.json`, JSON.stringify(OTHER));
    expect((await watchAlignmentCheck(INPUT, at('10:00'))).watched).toBe(true);
  });
});
