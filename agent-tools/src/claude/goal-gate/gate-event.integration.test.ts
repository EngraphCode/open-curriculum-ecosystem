import { describe, expect, it } from 'vitest';

import { PreToolUseDenyResponseSchema } from '../../hook-policy/types.js';
import { CHECKOUT, fakeComputer } from '../alignment-check/test-helpers/in-memory-computer.js';
import { gateAtEvent } from './gate-event.js';
import { GOAL_FILE, OPEN_DRIFT_FILE, STARTS_FILE } from './index-of-files.js';
import { withReport } from './open-drift.js';
import { startsSince } from './starts.js';
import { DELIVERY_PATH, GOAL_TEXT, LEAD, OTHER, plan, WORK_FOLDER } from './test-helpers.js';

const CLAIMS = `${CHECKOUT}/.agent/state/collaboration/active-claims.json`;
const WORK_LINE = 'Bake.\nWork plan: bake-1-01.ttl';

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

/** A checkout with a goal in hand, its two plans, and other files where a test gives them. */
function gate(more: Readonly<Record<string, string>> = {}) {
  const { files, at } = fakeComputer();
  const texts = {
    [`${CHECKOUT}/${GOAL_FILE}`]: GOAL_TEXT,
    [DELIVERY_PATH]: plan('DeliveryPlan', 'd', 'w'),
    [`${WORK_FOLDER}/bake-1-01.ttl`]: plan('WorkPlan', 'w', 'd'),
    ...more,
  };
  for (const [path, text] of Object.entries(texts)) {
    files.set(path, text);
  }
  const ports = {
    ...at('10:00'),
    appendText: (path: string, text: string) => {
      files.set(path, `${files.get(path) ?? ''}${text}`);
    },
  };
  return {
    files,
    /** The reason of the refusal, or an empty text for a pass. */
    start: (type: string, prompt: string, session = LEAD): string => {
      const input = { subagent_type: type, description: 'A job', prompt };
      const payload = { session_id: session, tool_name: 'Agent', tool_input: input };
      const output = gateAtEvent(JSON.stringify(payload), CHECKOUT, ports);
      const printed = output.ok ? output.value : 'failed';
      return printed === ''
        ? ''
        : PreToolUseDenyResponseSchema.parse(JSON.parse(printed)).hookSpecificOutput
            .permissionDecisionReason;
    },
    logged: () => startsSince(files.get(`${CHECKOUT}/${STARTS_FILE}`), new Date(0)),
  };
}

describe('the goal gate', () => {
  it('starts an agent for a work plan of the goal in hand', () => {
    expect(gate().start('implementer', WORK_LINE)).toBe('');
  });

  it('refuses one that names no work plan, with the goal, its plan and what to do', () => {
    const refusal = gate().start('implementer', 'Tidy the branches.');
    expect(refusal).toContain('goal 4: The bread is good.');
    expect(refusal).toContain(DELIVERY_PATH);
    expect(refusal).toContain(
      'If this piece is in the plan, name its work plan. If it is not, it is not to be done now.',
    );
  });

  it('refuses a work plan that is not there', () => {
    expect(gate().start('implementer', 'Work plan: tidy-1-01.ttl')).toContain('no such file');
  });

  it.each(['cricket-judgement-low', 'goal-alignment-reporter', 'claude-code-guide', 'web-fetch'])(
    'starts %s with no plan, also while drift waits',
    (type) => {
      const drift = withReport(
        undefined,
        { text: '- Oven: none. Seen in a clone.', keptIn: 'r' },
        4,
      );
      expect(gate({ [`${CHECKOUT}/${OPEN_DRIFT_FILE}`]: drift }).start(type, 'Look.')).toBe('');
    },
  );

  it('starts a planner only for the goal in hand', () => {
    const { start } = gate();
    expect(start('planner', 'Goal: 4')).toBe('');
    expect(start('planner', 'Goal: 2')).toContain('Goal: 4');
    expect(start('planner', WORK_LINE)).toContain('Goal: 4');
  });

  it('refuses every start while drift waits, and names each piece and the command', () => {
    const report = {
      text: '- Oven: none. Seen in a clone.\n- Door: none. Seen in a clone.',
      keptIn: 'r',
    };
    const drift = withReport(undefined, report, 4);
    const { start, files } = gate({ [`${CHECKOUT}/${OPEN_DRIFT_FILE}`]: drift });
    const refusal = start('implementer', WORK_LINE);
    expect(refusal).toContain('1. Oven: none');
    expect(refusal).toContain('2. Door: none');
    expect(refusal).toContain('alignment-check answer --piece <n>');
    expect(start('planner', 'Goal: 4')).toContain('1. Oven');
    files.set(`${CHECKOUT}/${OPEN_DRIFT_FILE}`, 'no json');
    expect(start('implementer', WORK_LINE)).toContain('cannot be read');
  });

  it('starts a planner that names its goal before a goal is in hand, so that the plan can be written', () => {
    const { start, files } = gate({ [CLAIMS]: LEAD_CLAIM });
    files.delete(`${CHECKOUT}/${GOAL_FILE}`);
    expect(start('planner', 'Goal: 4')).toBe('');
    expect(start('planner', 'Tidy up.')).toContain('Goal: <n>');
  });

  it('refuses the Lead while no goal is in hand, with the command that sets one', () => {
    const { start, files } = gate({ [CLAIMS]: LEAD_CLAIM });
    files.delete(`${CHECKOUT}/${GOAL_FILE}`);
    expect(start('implementer', WORK_LINE)).toContain('alignment-check goal set --goal');
    files.set(`${CHECKOUT}/${GOAL_FILE}`, 'no json');
    expect(start('implementer', WORK_LINE)).toContain('alignment-check goal set --goal');
  });
});

describe('whom the gate binds', () => {
  it('lets a session pass that neither the goal nor a claim names, and does not log it', () => {
    const { start, logged } = gate({ [CLAIMS]: LEAD_CLAIM });
    expect(start('implementer', 'Tidy.', OTHER)).toBe('');
    expect(logged()).toEqual([]);
  });

  it('lets every session pass where nobody leads', () => {
    const { start, files } = gate();
    files.delete(`${CHECKOUT}/${GOAL_FILE}`);
    expect(start('implementer', 'Tidy.')).toBe('');
  });

  it('lets another session pass whatever form its call has, and still binds the one that leads', () => {
    const { at, files } = fakeComputer();
    files.set(`${CHECKOUT}/${GOAL_FILE}`, GOAL_TEXT);
    const ports = { ...at('10:00'), appendText: () => undefined };
    const odd = { subagent_type: null, description: 7, prompt: ['Tidy.'] };
    const judge = (session: string) =>
      gateAtEvent(
        JSON.stringify({ session_id: session, tool_name: 'Agent', tool_input: odd }),
        CHECKOUT,
        ports,
      );
    expect(judge(OTHER)).toEqual({ ok: true, value: '' });
    const bound = judge(LEAD);
    expect(bound.ok ? bound.value : '').toContain('"deny"');
  });

  it('fails where it is given no payload that it can read', () => {
    const { at } = fakeComputer();
    const ports = { ...at('10:00'), appendText: () => undefined };
    expect(gateAtEvent('no json', CHECKOUT, ports).ok).toBe(false);
  });
});

describe('the log of starts', () => {
  it('holds each start of a bound session, with what it named and the verdict', () => {
    const { start, logged } = gate();
    start('implementer', WORK_LINE);
    start('planner', 'Goal: 2');
    start('reviewer', 'Look.');
    const at = '2000-01-01T10:00:00.000Z';
    expect(logged()).toEqual([
      { at, type: 'implementer', description: 'A job', named: 'bake-1-01.ttl', allowed: true },
      { at, type: 'planner', description: 'A job', named: 'Goal: 2', allowed: false },
      { at, type: 'reviewer', description: 'A job', named: null, allowed: false },
    ]);
  });
});

describe('an evening of starts with no plan', () => {
  it('stops each but the checks', () => {
    const { start, logged } = gate();
    const types = [
      'implementer',
      'reviewer',
      'coordinator',
      'code-expert',
      'planner',
      'cricket-judgement-high',
    ];
    const allowed = types.filter(
      (type) => start(type, 'You are started by the Lead.\nTidy up.') === '',
    );
    expect(allowed).toEqual(['cricket-judgement-high']);
    expect(logged()).toHaveLength(types.length);
  });
});
