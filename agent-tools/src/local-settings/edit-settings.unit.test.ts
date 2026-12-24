import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { addLines, removeLines } from './edit-settings.js';
import { type SettingsLine } from './settings-lines.js';

const SOUND: SettingsLine = {
  kind: 'hook',
  name: 'Notification',
  value: { matcher: 'permission_prompt', hooks: [{ type: 'command', command: 'ring' }] },
};
const PLACE: SettingsLine = { kind: 'env', name: 'PLACE', value: 'here' };
const SECRET = 'a-made-secret';

/** A made settings file with short lists on one line, as a person may write them. */
const SETTINGS = `{
  "model": "opus",
  "permissions": { "allow": ["Bash(ls:*)", "Read"] },
  "env": {
    "TOKEN": "${SECRET}"
  },
  "hooks": {
    "PreToolUse": [{ "matcher": "Bash", "hooks": [] }]
  }
}
`;

function added(text: string, ...lines: readonly SettingsLine[]): string {
  return unwrap(addLines(text, lines)).text;
}

describe('addLines', () => {
  it('adds the lines and keeps every other line as it was written', () => {
    const text = added(SETTINGS, SOUND, PLACE);
    expect(JSON.parse(text)).toMatchObject({
      env: { TOKEN: SECRET, PLACE: 'here' },
      hooks: { PreToolUse: [{ matcher: 'Bash', hooks: [] }], Notification: [SOUND.value] },
    });
    const withoutCommas = text.split('\n').map((line) => line.replace(/,$/, ''));
    const kept = SETTINGS.split('\n').map((line) => line.replace(/,$/, ''));
    expect(withoutCommas).toEqual(expect.arrayContaining(kept));
  });

  it('makes the blocks that are missing', () => {
    expect(JSON.parse(added('{}', SOUND, PLACE))).toEqual({
      env: { PLACE: 'here' },
      hooks: { Notification: [SOUND.value] },
    });
  });

  it('keeps the other entries of the same event', () => {
    const text = '{"hooks": {"Notification": [{"matcher": "other"}]}}';
    expect(JSON.parse(added(text, SOUND))).toEqual({
      hooks: { Notification: [{ matcher: 'other' }, SOUND.value] },
    });
  });

  it('changes nothing when the lines are there', () => {
    const text = added(SETTINGS, SOUND, PLACE);
    expect(unwrap(addLines(text, [SOUND, PLACE]))).toEqual({ text, changed: [] });
  });
});

describe('removeLines', () => {
  it('gives back the text from before the lines were added', () => {
    const text = added(SETTINGS, SOUND, PLACE);
    expect(unwrap(removeLines(text, [SOUND, PLACE])).text).toBe(SETTINGS);
  });

  it('takes out only the given entry, wherever it stands', () => {
    const other = { matcher: 'other' };
    const text = JSON.stringify({ hooks: { Notification: [SOUND.value, other] } });
    expect(JSON.parse(unwrap(removeLines(text, [SOUND])).text)).toEqual({
      hooks: { Notification: [other] },
    });
  });

  it('takes out a block that it leaves empty', () => {
    const text = JSON.stringify({ model: 'x', hooks: { Notification: [SOUND.value] } });
    expect(JSON.parse(unwrap(removeLines(text, [SOUND])).text)).toEqual({ model: 'x' });
  });

  it('changes nothing when the lines are not there', () => {
    expect(unwrap(removeLines(SETTINGS, [SOUND, PLACE]))).toEqual({ text: SETTINGS, changed: [] });
  });
});

describe('a settings file that cannot be edited', () => {
  const token: SettingsLine = { kind: 'env', name: 'TOKEN', value: 'another' };

  it('names a variable that has another value, and not the value', () => {
    for (const change of [addLines, removeLines]) {
      const result = change(SETTINGS, [SOUND, token]);
      expect(result.ok ? '' : result.error.message).toContain('env.TOKEN');
      expect(result.ok ? '' : result.error.message).not.toContain(SECRET);
    }
  });

  it.each([
    ['is not JSON', `{"env": {"TOKEN": "${SECRET}"`],
    ['holds something else than JSON', `${SECRET}`],
    ['holds hooks of another form', `{"hooks": {"Notification": "${SECRET}"}}`],
    ['holds a key twice', `{"hooks": {"${SECRET}": []}, "hooks": {}}`],
  ])('is refused when it %s, and none of it is quoted', (_case, text) => {
    const result = addLines(text, [SOUND]);
    expect(result.ok).toBe(false);
    expect(result.ok ? '' : result.error.message).not.toContain(SECRET);
  });
});
