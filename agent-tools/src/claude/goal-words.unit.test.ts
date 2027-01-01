import { describe, expect, it } from 'vitest';

import { goalWords } from './goal-words.js';

const wordsFor = (fields: object): string | undefined => goalWords(JSON.stringify(fields));

describe('the words on the current goal', () => {
  it('send the Lead to the plans', () => {
    expect(wordsFor({ agent_type: 'lead-coordinator' })).toContain(
      "which the project's own records name",
    );
  });

  it.each([
    ['a session of another role', { agent_type: 'coordinator' }],
    ['a session of no role', {}],
    ["an agent inside the Lead's session", { agent_type: 'lead-coordinator', agent_id: 'a1' }],
  ])('tell %s nothing', (_name, fields) => {
    expect(wordsFor(fields)).toBeUndefined();
  });
});
