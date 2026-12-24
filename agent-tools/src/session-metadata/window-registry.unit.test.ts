import { describe, expect, it } from 'vitest';

import { resolveWindowTokens } from './window-registry.js';

describe('resolveWindowTokens', () => {
  it.each([
    'claude-fable-5-2',
    'claude-fable-5-1',
    'claude-fable-5',
    'claude-opus-5-6',
    'claude-opus-5-5',
    'claude-sonnet-5-6',
    'claude-sonnet-5-5',
    'claude-sonnet-5',
    'claude-haiku-5-5',
  ])(
    'gives %s, which has a native 1M window, the same size with and without the [1m] marker',
    (model) => {
      const bare = resolveWindowTokens(model);

      expect(bare).toBeDefined();
      expect(resolveWindowTokens(`${model}[1m]`)).toBe(bare);
    },
  );

  it('gives a model that reaches 1M only through the [1m] marker a larger size with it', () => {
    const bare = resolveWindowTokens('claude-opus-4-6');

    expect(bare).toBeDefined();
    expect(resolveWindowTokens('claude-opus-4-6[1m]')).toBeGreaterThan(Number(bare));
  });

  it('returns undefined for an unknown model', () => {
    expect(resolveWindowTokens('some-future-model')).toBeUndefined();
  });
});
