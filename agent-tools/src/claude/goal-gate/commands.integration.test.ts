import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import {
  CHECKOUT,
  fakeComputer,
  INPUT,
} from '../alignment-check/test-helpers/in-memory-computer.js';
import { answerDrift, goalInHandWords, setGoal } from './commands.js';
import { parseGoal } from './goal-in-hand.js';
import { GOAL_FILE, OPEN_DRIFT_FILE } from './index-of-files.js';
import { withReport } from './open-drift.js';
import { DELIVERY_PATH, LEAD, plan } from './test-helpers.js';

const REQUEST = {
  goal: 4,
  plan: DELIVERY_PATH,
  words: 'Bake now.',
  at: '2000-01-01T08:00:00Z',
  session: LEAD,
};
const GOAL_PATH = `${CHECKOUT}/${GOAL_FILE}`;
const DRIFT_PATH = `${CHECKOUT}/${OPEN_DRIFT_FILE}`;

/** A computer with a delivery plan, and a goals file in force that holds goal 4. */
function computer() {
  const fake = fakeComputer();
  fake.files.set(DELIVERY_PATH, plan('DeliveryPlan', 'd'));
  fake.answers.set('show', ok('```text\n4. **The bread is good.**\n```\n'));
  return { files: fake.files, ports: fake.at('10:00') };
}

describe('setting the goal in hand', () => {
  it('keeps the goal with its sentence, its plan, the words that gave it and the session', async () => {
    const { files, ports } = computer();
    const set = await setGoal(REQUEST, INPUT, ports);
    expect(set.ok ? set.value : '').toContain('The bread is good.');
    expect(parseGoal(files.get(GOAL_PATH))).toEqual({
      ok: true,
      value: { ...REQUEST, says: 'The bread is good.', session: LEAD.slice(0, 6) },
    });
  });

  it.each([
    ['a goal that is not in force', { goal: 5 }, 'goal 5 does not stand in'],
    ['a file that is no delivery plan', { plan: '/elsewhere.ttl' }, 'is not a delivery plan'],
    ['no session', { session: undefined }, 'PRACTICE_AGENT_SESSION_ID_CLAUDE'],
    ['a time that is none', { at: 'this morning' }, 'at'],
  ])('refuses %s, and keeps nothing', async (_case, change, why) => {
    const { files, ports } = computer();
    const set = await setGoal({ ...REQUEST, ...change }, INPUT, ports);
    expect(set.ok ? '' : set.error).toContain(why);
    expect(files.has(GOAL_PATH)).toBe(false);
  });
});

describe('answering drift', () => {
  const keptIn = 'reports/one.md';
  const text = '- Oven: none. Seen in a clone.';

  it('lets the piece go, and keeps the answer with the report that named it', () => {
    const { files, ports } = computer();
    files.set(`${CHECKOUT}/${keptIn}`, `${text}\n`);
    files.set(DRIFT_PATH, withReport(undefined, { text, keptIn }, 4));
    expect(goalInHandWords(CHECKOUT, ports)).toContain('1. Oven: none');
    const answered = answerDrift(
      { piece: 1, kind: 'stopped', words: 'It is off.' },
      CHECKOUT,
      ports,
    );
    expect(answered.ok ? answered.value : '').toContain('No drift waits');
    expect(files.get(`${CHECKOUT}/${keptIn}`)).toBe(
      `${text}\nAnswer to piece 1 (Oven), 2000-01-01T10:00:00.000Z, stopped: It is off.\n`,
    );
  });

  it('refuses an answer to a piece that does not wait', () => {
    const { ports } = computer();
    const answered = answerDrift({ piece: 1, kind: 'wrong', words: 'No.' }, CHECKOUT, ports);
    expect(answered.ok ? '' : answered.error).toContain('none does');
  });
});
