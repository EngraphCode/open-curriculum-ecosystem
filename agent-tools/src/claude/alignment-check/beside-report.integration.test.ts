import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { GOAL_FILE, OPEN_DRIFT_FILE, STARTS_FILE } from '../goal-gate/index-of-files.js';
import { runAlignmentCheck } from './run.js';
import {
  CHECKOUT,
  type FakeComputer,
  fakeComputer,
  INPUT,
  SETTINGS_PATH,
} from './test-helpers/in-memory-computer.js';

const DRIFTING = [
  'Verdict: drifting',
  '- The shed is painted: none. Seen in someone/tools, 1111.',
  '- The gate is mended: goal 1. Seen in someone/tools, 2222.',
  '- The path is laid: goal 2. Seen in someone/tools, 3333.',
].join('\n');

/** Ask at a time: what the session is told, and what the agent was given to read. */
async function ask(
  fake: FakeComputer,
  time: string,
): Promise<{ readonly told: string | undefined; readonly prompt: string }> {
  const ports = fake.at(time);
  const prompts: string[] = [];
  const outcome = await runAlignmentCheck(INPUT, {
    ...ports,
    run: (call) => {
      prompts.push(...(call.command === 'claude' ? [call.input] : []));
      return ports.run(call);
    },
  });
  return { told: outcome.kind === 'told' ? outcome.message : undefined, prompt: prompts.join() };
}

function start(allowed: boolean): string {
  const at = '2000-01-01T10:30:00.000Z';
  const description = 'Paint the shed';
  return `${JSON.stringify({ at, type: 'builder', description, named: 'one.ttl', allowed })}\n`;
}

/** The start of an agent that only looks something over, which the gate lets start with no plan. */
function freeStart(): string {
  const at = '2000-01-01T10:40:00.000Z';
  const free = { at, type: 'looker', description: 'Give a second opinion', named: null };
  return `${JSON.stringify({ ...free, allowed: true })}\n`;
}

/** A computer whose agent reports a piece of drift, with goal 2 in hand. */
function drifting(): FakeComputer {
  const fake = fakeComputer();
  const result = { is_error: false, subtype: 'success', result: DRIFTING };
  fake.answers.set('claude', ok(JSON.stringify(result)));
  const goal = {
    goal: 2,
    says: 'The path is laid.',
    plan: '/project/office/ledger/plans/path.ttl',
    session: '123abc',
    words: 'Lay the path.',
    at: '2000-01-01T09:00:00Z',
  };
  fake.files.set(`${CHECKOUT}/${GOAL_FILE}`, JSON.stringify(goal));
  return fake;
}

function kept({ files }: FakeComputer): string | undefined {
  return [...files].find(([path]) => path.includes('/reports/'))?.[1];
}

describe('the starts of agents since the last check', () => {
  it('make a check where nothing else moved, and are given to its agent', async () => {
    const fake = fakeComputer();
    await ask(fake, '10:00');
    fake.files.set(`${CHECKOUT}/${STARTS_FILE}`, start(true));
    const { told, prompt } = await ask(fake, '11:00');
    expect(told).toContain('Verdict: aligned');
    expect(prompt).toContain('Paint the shed');
    expect((await ask(fake, '12:00')).told).toBeUndefined();
  });

  it('make no check where all of them were refused', async () => {
    const fake = fakeComputer();
    await ask(fake, '10:00');
    fake.files.set(`${CHECKOUT}/${STARTS_FILE}`, start(false));
    expect((await ask(fake, '11:00')).told).toBeUndefined();
  });

  it('leave out an agent that needs no plan, which so makes no check and is no piece', async () => {
    const fake = fakeComputer();
    await ask(fake, '10:00');
    fake.files.set(`${CHECKOUT}/${STARTS_FILE}`, freeStart());
    expect((await ask(fake, '11:00')).told).toBeUndefined();
    fake.files.set(`${CHECKOUT}/${STARTS_FILE}`, `${freeStart()}${start(true)}`);
    const { prompt } = await ask(fake, '12:00');
    expect(prompt).toContain('Paint the shed');
    expect(prompt).not.toContain('Give a second opinion');
  });
});

describe('the drift that a report names', () => {
  it('is recorded by the goal in hand, and the session is told where and how to answer it', async () => {
    const fake = drifting();
    const { told } = await ask(fake, '10:00');
    const open = fake.files.get(`${CHECKOUT}/${OPEN_DRIFT_FILE}`);
    expect(open).toContain('The shed is painted');
    expect(open).toContain('The gate is mended');
    expect(open).not.toContain('The path is laid');
    expect(told).toContain(OPEN_DRIFT_FILE);
    expect(told).toContain('alignment-check answer --piece');
  });

  it('is not spoken of where every piece serves the goal', async () => {
    const { told } = await ask(fakeComputer(), '10:00');
    expect(told).toContain('Verdict: aligned');
    expect(told).not.toContain('Drift is open');
  });

  it('is told not to be recorded while an answer is being written', async () => {
    const fake = drifting();
    const outcome = await runAlignmentCheck(INPUT, {
      ...fake.at('10:00'),
      alone: (lock, act) => {
        if (!lock.includes('open-drift')) {
          act();
        }
      },
    });
    expect(outcome).toMatchObject({ kind: 'told' });
    expect(outcome.kind === 'told' && outcome.message).toContain('could not be recorded');
  });

  it('never costs the session its report where it cannot be recorded, and that is said', async () => {
    const fake = drifting();
    fake.unwritable.add('open-drift');
    const { told } = await ask(fake, '10:00');
    expect(told).toContain('Verdict: drifting');
    expect(told).toContain('no space left');
    expect(kept(fake)).toContain('Verdict: drifting');
  });
});

describe('work that is directed elsewhere', () => {
  it('is named in the message and in the kept report, each entry in one line', async () => {
    const fake = fakeComputer();
    const settings: unknown = JSON.parse(fake.files.get(SETTINGS_PATH) ?? '');
    const elsewhere = [
      {
        repository: 'someone/tools',
        branch: 'feat/one',
        whose: 'another session',
        words: 'Do this\nthere.',
        at: '2000-01-01T09:00:00Z',
      },
    ];
    fake.files.set(SETTINGS_PATH, JSON.stringify(Object.assign({}, settings, { elsewhere })));
    const { told } = await ask(fake, '10:00');
    for (const text of [told, kept(fake)]) {
      const line = text?.split('\n').find((one) => one.includes('feat/one'));
      expect(line).toContain('someone/tools');
      expect(line).toContain('another session');
      expect(line).toContain('Do this there.');
    }
  });

  it('is not spoken of where there is none', async () => {
    const fake = fakeComputer();
    await ask(fake, '10:00');
    expect(kept(fake)).toBe('Verdict: aligned\n');
  });
});
