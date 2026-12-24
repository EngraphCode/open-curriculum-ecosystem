import { describe, expect, it } from 'vitest';

import { resolveSessionsDir } from './claude-sessions-io.js';

describe('resolveSessionsDir', () => {
  it('looks in the folder that Claude Code was told to use', () => {
    expect(resolveSessionsDir({ CLAUDE_CONFIG_DIR: '/srv/claude-work' }, '/home/someone')).toBe(
      '/srv/claude-work/sessions',
    );
  });

  it.each([{}, { CLAUDE_CONFIG_DIR: '' }])('looks in the home folder without one: %o', (env) => {
    expect(resolveSessionsDir(env, '/home/someone')).toBe('/home/someone/.claude/sessions');
  });
});
