import { sep } from 'node:path';

import { allowancePath, resolveAllowanceStateDir } from '../../src/claude/statusline-allowance';

const hostForm = (posixPath: string): string => posixPath.split('/').join(sep);

describe('allowancePath', () => {
  it('names the documented file for a session seed of the harness form', () => {
    const dir = resolveAllowanceStateDir({ XDG_STATE_HOME: '/x/state' }, '/workspace/u');
    expect(allowancePath(dir, 'c32a7d1d-A_40b')).toBe(
      hostForm('/x/state/practice-statusline-allowance/c32a7d1d-A_40b.json'),
    );
    expect(resolveAllowanceStateDir({}, '/workspace/u')).toBe(
      hostForm('/workspace/u/.local/state/practice-statusline-allowance'),
    );
  });

  it('names no path for a seed outside the form, so two seeds never share a file', () => {
    for (const seed of ['', 'a/b', 'a.b', '..', 'a b', 'a'.repeat(129)]) {
      expect(allowancePath('/base', seed)).toBeUndefined();
    }
    expect(allowancePath('/base', 'a'.repeat(128))).toBeDefined();
  });
});
