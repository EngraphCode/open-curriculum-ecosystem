import { describe, expect, it } from 'vitest';

import { resolveWindowTokens } from './window-registry.js';

describe('resolveWindowTokens', () => {
  it('gives a model with a native 1M window the same size with and without the [1m] marker', () => {
    const bare = resolveWindowTokens('claude-opus-5-5');

    expect(bare).toBeDefined();
    expect(resolveWindowTokens('claude-opus-5-5[1m]')).toBe(bare);
  });

  it('gives a model that reaches 1M only through the [1m] marker more room with it', () => {
    expect(resolveWindowTokens('claude-opus-4-6')).toBe(200_000);
    expect(resolveWindowTokens('claude-opus-4-6[1m]')).toBe(1_000_000);
  });

  it('returns undefined for an unknown model', () => {
    expect(resolveWindowTokens('some-future-model')).toBeUndefined();
  });
});
