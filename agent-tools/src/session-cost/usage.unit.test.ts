import { describe, expect, it } from 'vitest';

import { usage, usedBy } from './usage.js';

const MODEL = 'claude-opus-5-6';
const amounts = (input: number, hour: number, five: number, read: number) => ({
  input_tokens: input,
  cache_creation: { ephemeral_1h_input_tokens: hour, ephemeral_5m_input_tokens: five },
  cache_read_input_tokens: read,
  output_tokens: 90_000,
});

describe('what a call held', () => {
  it('is its input with what it wrote to the cache and read from it, and not its output', () => {
    expect(usedBy(MODEL, usage.parse(amounts(1, 20, 300, 4000)))?.held).toBe(4321);
  });

  it('is what its own last part was sent, where it lists parts', () => {
    const given = {
      ...amounts(5, 50, 500, 5000),
      iterations: [
        { type: 'message', ...amounts(1, 10, 100, 1000) },
        { type: 'message', ...amounts(2, 20, 200, 2000) },
        { type: 'advisor_message', model: 'invented-1', ...amounts(3, 30, 300, 3000) },
      ],
    };

    expect(usedBy(MODEL, usage.parse(given))?.held).toBe(2222);
  });
});
