import { describe, expect, it } from 'vitest';

import { matchesArgvPattern } from './argument-matcher.js';

describe('matchesArgvPattern — a redirection', () => {
  it('reads no redirection or its target as an operand', () => {
    expect(matchesArgvPattern('git checkout /*', 'git checkout main 2> /dev/null')).toBe(false);
    expect(matchesArgvPattern('git checkout ./*', 'git checkout > /dev/null ./a.txt')).toBe(true);
  });

  it('reads the operand after a zsh number range, whose last character is no redirection', () => {
    expect(matchesArgvPattern('git checkout * *', 'git checkout main <-> a.txt')).toBe(true);
  });
});
