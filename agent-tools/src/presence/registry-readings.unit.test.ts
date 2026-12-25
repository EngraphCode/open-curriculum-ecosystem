import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { parseIdleTime, parseScreenLocked } from './registry-readings.js';

describe('parseIdleTime', () => {
  it('gives milliseconds', () => {
    expect(parseIdleTime('    {\n      "HIDIdleTime" = 90000000000\n    }\n')).toEqual(ok(90_000));
  });

  it('fails when no idle time is printed', () => {
    expect(parseIdleTime('').ok).toBe(false);
  });
});

describe('parseScreenLocked', () => {
  it('tells a locked screen from an unlocked one', () => {
    expect(parseScreenLocked('      "IOConsoleLocked" = Yes\n')).toEqual(ok(true));
    expect(parseScreenLocked('      "IOConsoleLocked" = No\n')).toEqual(ok(false));
  });

  it('fails when no lock state is printed', () => {
    expect(parseScreenLocked('').ok).toBe(false);
  });
});
