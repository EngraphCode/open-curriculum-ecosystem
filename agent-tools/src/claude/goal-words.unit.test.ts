import { describe, expect, it } from 'vitest';

import { GOAL_FILE, OPEN_DRIFT_FILE } from './goal-gate/index-of-files.js';
import { withReport } from './goal-gate/open-drift.js';
import { goalWords } from './goal-words.js';

const GOAL = JSON.stringify({
  goal: 2,
  says: 'Teachers find a lesson by what it means.',
  plan: '/plans/delivery-plans/search-1.ttl',
  session: 'abc123',
  words: 'Work on goal 2',
  at: '2026-01-05T09:00:00Z',
});

function wordsFor(
  files: Readonly<Record<string, string>>,
  sessionId: string,
  payload: Readonly<Record<string, string>> = {},
): string | undefined {
  return goalWords({
    stdinText: JSON.stringify(payload),
    sessionId,
    projectRoot: '/checkout',
    readTextFile: (path) => files[path],
  });
}

const withGoal = { [`/checkout/${GOAL_FILE}`]: GOAL };
const lead = { agent_type: 'lead-coordinator' };

describe('the words on the goal in hand', () => {
  it('tells the session that works towards the goal what it says and where its plan is', () => {
    const words = wordsFor(withGoal, 'abc123-the-rest');

    expect(words).toContain('goal 2: Teachers find a lesson by what it means.');
    expect(words).toContain('/plans/delivery-plans/search-1.ttl');
  });

  it('names each piece of drift that waits for an answer', () => {
    const report = '- Colours of the menu | serves: none | seen in: example/app, branch feat/menu';
    const drift = withReport(undefined, { text: report, keptIn: 'reports/one.md' }, 2);

    const words = wordsFor(
      { ...withGoal, [`/checkout/${OPEN_DRIFT_FILE}`]: drift },
      'abc123-the-rest',
    );

    expect(words).toContain('1. Colours of the menu');
  });

  it('has a Lead with no goal in hand write the plans and set one', () => {
    expect(wordsFor({}, 'def456-the-rest', lead)).toContain('alignment-check goal set');
  });

  it('has a new Lead set the goal of the one before for its own session', () => {
    const words = wordsFor(withGoal, 'def456-the-rest', lead);

    expect(words).toContain('goal 2:');
    expect(words).toContain('abc123');
    expect(words).toContain('alignment-check goal set');
  });

  it('tells any other session nothing', () => {
    expect(wordsFor(withGoal, 'def456-the-rest')).toBeUndefined();
  });

  it('tells an agent inside the session nothing', () => {
    expect(wordsFor(withGoal, 'abc123-the-rest', { ...lead, agent_id: 'a1' })).toBeUndefined();
  });
});
