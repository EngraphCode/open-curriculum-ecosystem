import { describe, expect, it } from 'vitest';

import { ownString } from './own-string.js';

describe('ownString', () => {
  it.each(['', 'Bash ls', 'zwölf €', 'half a pair \ud83d'])('gives the same text: %j', (text) => {
    expect(ownString(text)).toBe(text);
  });
});
