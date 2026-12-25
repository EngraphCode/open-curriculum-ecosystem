import { describe, expect, it } from 'vitest';

import { findBlockedPattern } from './blocked-patterns.js';

const PRINTS_ENV_FILE = { pattern: 'cat .env', match: 'env-file-print' } as const;

describe('a command that would print an env file', () => {
  it.each([
    'cat .env.example.local',
    "git grep --no-index KEY -- .env ':!docs/.env*'",
    'cat <-> .env',
  ])('is found in %s', (command) => {
    expect(findBlockedPattern(command, [PRINTS_ENV_FILE])).toBe(PRINTS_ENV_FILE);
  });

  it.each([
    'cat apps/x/.env.local.example',
    "git grep -n KEY origin/main -- apps ':!*/.env*'",
    "git grep -n KEY -- ':^apps/.env'",
    "git diff main -- ':(exclude)**/.env*'",
  ])('is not found in %s, which names a template or a file to leave out', (command) => {
    expect(findBlockedPattern(command, [PRINTS_ENV_FILE])).toBeNull();
  });

  it('is not found in an edit in place, which prints nothing', () => {
    const command = "perl -0777pi -e 's/a/b/' .env";

    expect(findBlockedPattern(command, [PRINTS_ENV_FILE])).toBeNull();
  });
});
