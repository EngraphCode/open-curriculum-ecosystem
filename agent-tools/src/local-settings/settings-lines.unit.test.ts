import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { describeLine, parseSettingsLines } from './settings-lines.js';

describe('parseSettingsLines', () => {
  it('gives each variable and each hook entry as a line', () => {
    const text = '{"env": {"A_NAME": "a"}, "hooks": {"Stop": [{"hooks": []}, {"matcher": "x"}]}}';
    expect(parseSettingsLines(text)).toEqual(
      ok([
        { kind: 'env', name: 'A_NAME', value: 'a' },
        { kind: 'hook', name: 'Stop', value: { hooks: [] } },
        { kind: 'hook', name: 'Stop', value: { matcher: 'x' } },
      ]),
    );
  });

  it.each([
    ['permissions', '{"permissions": {"allow": ["Bash"]}, "env": {"A": "a"}}'],
    ['another key', '{"model": "x", "env": {"A": "a"}}'],
    ['a variable that is no text', '{"env": {"A": 1}}'],
    ['no line', '{"hooks": {"Stop": []}}'],
    ['no JSON', '{'],
  ])('refuses %s', (_case, text) => {
    expect(parseSettingsLines(text).ok).toBe(false);
  });
});

describe('describeLine', () => {
  it('names where the line goes', () => {
    expect(describeLine({ kind: 'env', name: 'A', value: 'b' })).toBe('env.A: "b"');
    expect(describeLine({ kind: 'hook', name: 'Stop', value: { matcher: 'x' } })).toBe(
      'hooks.Stop: {"matcher":"x"}',
    );
  });
});
