import { describe, expect, it } from 'vitest';

import { GOAL_FILE } from './goal-in-view/index-of-files.js';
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
    readText: (path) => files[path],
    list: (folder) =>
      Object.keys(files)
        .filter((path) => path.startsWith(`${folder}/`))
        .map((path) => path.slice(folder.length + 1)),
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

  it('gives the last judgement of the work, as it stands before the pieces of the report', () => {
    const folder = '/checkout/.claude/logs/alignment-check/reports';
    const report = 'Few can use it yet.\nVerdict: aligned\n- Colours of the menu: goal 2.';
    const files = { ...withGoal, [`${folder}/2026-01-05T10-00-00.000Z.md`]: report };

    const words = wordsFor(files, 'abc123-the-rest');

    expect(words).toContain('Few can use it yet.\nVerdict: aligned');
    expect(words).not.toContain('Colours of the menu');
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
