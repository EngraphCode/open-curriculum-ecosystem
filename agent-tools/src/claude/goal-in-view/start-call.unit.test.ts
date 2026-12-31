import { describe, expect, it } from 'vitest';

import { readStart } from './start-call.js';

const read = (tool: string, input: object) =>
  readStart(JSON.stringify({ session_id: 's', tool_name: tool, tool_input: input }));

describe('a call that starts an agent', () => {
  it('is read into the session, the type and the description', () => {
    const input = { subagent_type: 'implementer', description: 'Bake', prompt: 'Bake.' };
    expect(read('Agent', input)).toEqual({
      ok: true,
      value: { session: 's', type: 'implementer', description: 'Bake' },
    });
  });

  it('has the usual type where it names none', () => {
    expect(read('Agent', { prompt: 'Plan it.' })).toMatchObject({
      value: { type: 'general-purpose' },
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
