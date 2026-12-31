import { describe, expect, it } from 'vitest';

import { GOAL_FILE, STARTS_FILE } from '../goal-in-view/index-of-files.js';
import { runAlignmentCheck } from './run.js';
import {
  CHECKOUT,
  type FakeComputer,
  fakeComputer,
  INPUT,
} from './test-helpers/in-memory-computer.js';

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

/** A line of the log of starts. */
const START = `${JSON.stringify({ at: '2000-01-01T10:30:00.000Z', type: 'builder', description: 'Paint the shed' })}\n`;

/** A computer with goal 2 in hand. */
function withGoal(): FakeComputer {
  const fake = fakeComputer();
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

describe('the goal in hand', () => {
  it('is given to the agent, with the words that gave it', async () => {
    const { prompt } = await ask(withGoal(), '10:00');
    expect(prompt).toContain('The path is laid.');
    expect(prompt).toContain('Lay the path.');
    expect(prompt).not.toContain('No goal is in hand');
  });

  it('is said not to be there where there is none', async () => {
    const { prompt } = await ask(fakeComputer(), '10:00');
    expect(prompt).toContain('No goal is in hand');
  });

  it('is never taken for none where its file is broken, which the message says', async () => {
    const fake = withGoal();
    fake.files.set(`${CHECKOUT}/${GOAL_FILE}`, '{}');
    const { told, prompt } = await ask(fake, '10:00');
    expect(told).toContain(GOAL_FILE);
    expect(prompt).toBe('');
  });
});

describe('the starts of agents since the last check', () => {
  it('make a check where nothing else moved, and are given to its agent', async () => {
    const fake = fakeComputer();
    await ask(fake, '10:00');
    fake.files.set(`${CHECKOUT}/${STARTS_FILE}`, START);
    const { told, prompt } = await ask(fake, '11:00');
    expect(told).toContain('Verdict: aligned');
    expect(prompt).toContain('Paint the shed');
    expect((await ask(fake, '12:00')).told).toBeUndefined();
  });
});
