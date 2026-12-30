import { unwrap, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { minimumWaitOf, parseSettings } from './settings.js';

const WRITTEN = {
  records: '/project/office/ledger',
  repositories: 'lists/repositories.json',
  goals: 'aims',
  leaveOut: ['someone/diary'],
  minimumWaitMinutes: 45,
};

describe('parseSettings', () => {
  it('reads what the file says, with the wait in milliseconds', () => {
    expect(unwrap(parseSettings(JSON.stringify(WRITTEN)))).toStrictEqual({
      records: '/project/office/ledger',
      repositories: 'lists/repositories.json',
      goals: 'aims',
      leaveOut: ['someone/diary'],
      minimumWaitMs: 45 * 60_000,
      coordinators: 1,
    });
  });

  it('reads how many Coordinators there are, where the file says so', () => {
    const text = JSON.stringify({ ...WRITTEN, coordinators: 3 });
    expect(unwrap(parseSettings(text)).coordinators).toBe(3);
  });

  it('says so where there is no file', () => {
    expect(unwrapErr(parseSettings(undefined))).toContain('no settings file');
  });

  it.each([
    ['records', 'office/ledger'],
    ['records', '/project/office/../ledger'],
    ['repositories', '/lists/repositories.json'],
    ['goals', '../aims'],
    ['goals', '--aims'],
    ['leaveOut', undefined],
    ['minimumWaitMinutes', 0],
    ['coordinators', 0],
  ])('names the entry %s where it holds %s', (entry, value) => {
    const text = JSON.stringify({ ...WRITTEN, [entry]: value });
    expect(unwrapErr(parseSettings(text))).toContain(entry);
  });

  it('refuses an entry that it does not know, which may be a slip of the pen', () => {
    expect(parseSettings(JSON.stringify({ ...WRITTEN, leavesOut: [] })).ok).toBe(false);
  });
});

describe('minimumWaitOf', () => {
  it('is an hour where the settings cannot be read', () => {
    expect(minimumWaitOf(parseSettings('no json'))).toBe(60 * 60_000);
  });
});
