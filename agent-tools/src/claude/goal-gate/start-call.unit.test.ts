import { describe, expect, it } from 'vitest';

import { readStart } from './start-call.js';

const read = (tool: string, input: object) =>
  readStart(JSON.stringify({ session_id: 's', tool_name: tool, tool_input: input }));

describe('what a call that starts an agent names', () => {
  it('names the work plan on a line of its own in the prompt', () => {
    const prompt = 'Bake.\nWork plan: bake-1-01.ttl\nThen rest.';
    expect(read('Agent', { subagent_type: 'implementer', description: 'Bake', prompt })).toEqual({
      ok: true,
      value: {
        session: 's',
        type: 'implementer',
        description: 'Bake',
        workPlan: 'bake-1-01.ttl',
        goal: undefined,
      },
    });
  });

  it.each([
    ['words round it', 'See Work plan: bake-1-01.ttl for more'],
    ['a path', 'Work plan: ../secret/bake-1-01.ttl'],
    ['no name', 'Work plan: the second one'],
  ])('names none where the line has %s', (_case, prompt) => {
    expect(read('Agent', { prompt })).toMatchObject({ value: { workPlan: undefined } });
  });

  it('reads the goal of a planner, and gives an agent with no type the usual one', () => {
    expect(read('Agent', { prompt: 'Goal: 4\nPlan it.' })).toMatchObject({
      value: { type: 'general-purpose', goal: 4 },
    });
  });

  it.each([
    [
      'a comment of its script',
      { script: 'export const meta = {};\n// Work plan: bake-1-01.ttl\n' },
    ],
    ['its arguments', { name: 'fleet', args: { plan: 'Work plan: bake-1-01.ttl' } }],
  ])('finds the work plan of a workflow in %s', (_case, input) => {
    expect(read('Workflow', input)).toMatchObject({
      value: { type: 'Workflow', workPlan: 'bake-1-01.ttl' },
    });
  });

  it.each([
    ['its script', { script: "export const meta = { name: 'fleet', description: 'Bake it' };" }],
    ['its name', { name: 'Bake it', args: {} }],
    ['the path of its script', { scriptPath: 'Bake it' }],
  ])('describes a workflow, which says nothing of itself, by %s', (_case, input) => {
    expect(read('Workflow', input)).toMatchObject({ value: { description: 'Bake it' } });
  });

  it('refuses a payload that is none', () => {
    expect(readStart('no json').ok).toBe(false);
    expect(readStart('{"tool_name":"Agent"}').ok).toBe(false);
  });
});
