import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { CHECKOUT, fakeComputer } from '../alignment-check/test-helpers/in-memory-computer.js';
import { GOAL_FILE, STARTS_FILE } from './index-of-files.js';
import { startAtEvent } from './start-event.js';
import { startsSince } from './starts.js';
import { DELIVERY_PATH, GOAL_TEXT, LEAD, OTHER } from './test-helpers.js';

const CLAIMS = `${CHECKOUT}/.agent/state/collaboration/active-claims.json`;
const REPORTS = `${CHECKOUT}/.claude/logs/alignment-check/reports`;

const NEWEST_NAME = 'reports/2000-01-01T09-00-00.000Z.md';
const NEWEST = `${CHECKOUT}/.claude/logs/alignment-check/${NEWEST_NAME}`;

const DRIFTING = [
  'Most of the work went to the shed.',
  'Verdict: drifting',
  '- The shed is painted: none, since nobody bakes in it. Seen in someone/tools, 1111.',
  'Left out: nothing',
].join('\n');

/** A claim of the session that leads. */
const LEAD_CLAIM = JSON.stringify({
  schema_version: '1.4.0',
  claims: [
    {
      claim_id: 'claim-1',
      agent_id: {
        agent_name: 'Somebody',
        platform: 'claude-code',
        model: 'some-model',
        session_id_prefix: LEAD.slice(0, 6),
      },
      thread: 'roles',
      areas: [],
      claimed_at: '1999-01-01T00:00:00.000Z',
      freshness_seconds: 60,
      role: 'lead-coordinator',
      intent: 'Coordinate.',
    },
  ],
});

const payload = (type: string, session: string) => ({
  session_id: session,
  tool_name: 'Agent',
  tool_input: { subagent_type: type, description: 'A job', prompt: 'Tidy up.' },
});

/** A checkout with a goal in hand and a report of drift. */
function checkout() {
  const { files, unwritable, at } = fakeComputer();
  files.set(`${CHECKOUT}/${GOAL_FILE}`, GOAL_TEXT);
  files.set(`${REPORTS}/2000-01-01T08-00-00.000Z.md`, 'Verdict: aligned\n');
  files.set(NEWEST, DRIFTING);
  const ports = {
    ...at('10:00'),
    appendText: (path: string, text: string) => {
      if (unwritable.has(path)) {
        throw new Error('no space left');
      }
      files.set(path, `${files.get(path) ?? ''}${text}`);
    },
  };
  return {
    files,
    unwritable,
    /** What the program prints for a start. */
    start: (type = 'implementer', session = LEAD): string => {
      const output = startAtEvent(JSON.stringify(payload(type, session)), CHECKOUT, ports);
      return output.ok ? output.value : 'failed';
    },
    ask: (text: string) => startAtEvent(text, CHECKOUT, ports),
    logged: () => startsSince(files.get(`${CHECKOUT}/${STARTS_FILE}`), new Date(0)),
  };
}

/** An output that adds words to the start and decides nothing: any other key fails. */
const onlyWordsSchema = z.strictObject({
  hookSpecificOutput: z.strictObject({
    hookEventName: z.literal('PreToolUse'),
    additionalContext: z.string(),
  }),
});

/** The words beside a start that goes ahead. */
function beside(printed: string): string {
  return onlyWordsSchema.parse(JSON.parse(printed)).hookSpecificOutput.additionalContext;
}

describe('a start of an agent', () => {
  it('goes ahead where the last report says that the work drifts', () => {
    expect(beside(checkout().start())).toContain('Verdict: drifting');
  });

  it('goes ahead with no goal in hand, and with one that cannot be read', () => {
    const { start, files } = checkout();
    files.set(CLAIMS, LEAD_CLAIM);
    files.delete(`${CHECKOUT}/${GOAL_FILE}`);
    expect(beside(start())).toContain('No goal is in hand');
    files.set(`${CHECKOUT}/${GOAL_FILE}`, 'no json');
    expect(beside(start())).toContain(GOAL_FILE);
  });

  it('has the goal, its plan and the last judgement beside it', () => {
    const words = beside(checkout().start());
    expect(words).toContain('goal 4: The bread is good.');
    expect(words).toContain(DELIVERY_PATH);
    expect(words).toContain('Most of the work went to the shed.');
    expect(words).toContain('Verdict: drifting');
    expect(words).toContain(NEWEST_NAME);
    expect(words).not.toContain('The shed is painted');
  });

  it('has the goal beside it, and the reason, where the log cannot be written', () => {
    const { start, unwritable } = checkout();
    unwritable.add(`${CHECKOUT}/${STARTS_FILE}`);
    const words = beside(start());
    expect(words).toContain('The bread is good.');
    expect(words).toContain('no space left');
  });

  it('has a short report with no marked piece beside it whole', () => {
    const { start, files } = checkout();
    files.set(NEWEST, 'Verdict: aligned\nNothing was listed.');
    expect(beside(start())).toContain('Nothing was listed.');
  });

  it('has the first 2,000 characters of a long report with no marked piece, then its file', () => {
    const { start, files } = checkout();
    files.set(NEWEST, `${'a'.repeat(2_000)}bbb`);
    const [, after = ''] = beside(start()).split('a'.repeat(2_000));
    expect(after).not.toContain('bbb');
    expect(after).toContain(NEWEST_NAME);
  });

  it('is a fault that denies nothing where its payload cannot be read', () => {
    const output = checkout().ask('no json');
    expect(output.ok).toBe(false);
    expect(JSON.stringify(output)).not.toContain('deny');
  });

  it('goes ahead whatever form its call has', () => {
    const odd = { subagent_type: null, description: 7, prompt: ['Tidy.'] };
    const call = { session_id: LEAD, tool_name: 'Agent', tool_input: odd };
    const output = checkout().ask(JSON.stringify(call));
    expect(beside(output.ok ? output.value : '')).toContain('The bread is good.');
  });
});

describe('whose starts are answered', () => {
  it('answers and logs no session that neither the goal nor a claim names', () => {
    const { start, logged, files } = checkout();
    files.set(CLAIMS, LEAD_CLAIM);
    expect(start('implementer', OTHER)).toBe('');
    expect(logged()).toEqual([]);
  });

  it.each(['cricket-judgement-low', 'goal-alignment-reporter', 'claude-code-guide', 'web-fetch'])(
    'neither answers nor logs a start of %s',
    (type) => {
      const { start, logged } = checkout();
      expect(start(type)).toBe('');
      expect(logged()).toEqual([]);
    },
  );
});

describe('the log of starts', () => {
  it('holds the time, the type and the description of each', () => {
    const { start, logged } = checkout();
    start('implementer');
    start('planner');
    const at = '2000-01-01T10:00:00.000Z';
    expect(logged()).toEqual([
      { at, type: 'implementer', description: 'A job' },
      { at, type: 'planner', description: 'A job' },
    ]);
  });
});
