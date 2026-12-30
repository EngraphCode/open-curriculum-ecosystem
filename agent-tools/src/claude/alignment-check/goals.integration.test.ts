import { err, ok, type Result, unwrap, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { findGoalsFile } from './goals.js';

function goalsFile(listed: Result<string, string>): Promise<Result<string, string>> {
  return findGoalsFile('/project/office/ledger', 'aims', {
    cwd: '/project/work/tools',
    environment: {},
    changedAt: () => undefined,
    now: () => new Date(0),
    endsAt: new Date(1),
    run: () => Promise.resolve(listed),
  });
}

describe('findGoalsFile', () => {
  it('gives the newest dated file, and passes over every other', async () => {
    const listed = ['README.md', '2000-01-09.md', '2000-01-10.md', '2000-01-02.md', 'zebra.md'];
    const found = await goalsFile(ok(listed.map((name) => `aims/${name}\n`).join('')));
    expect(unwrap(found)).toBe('aims/2000-01-10.md');
  });

  it.each([
    ['no file is dated', ok('aims/README.md\n'), 'no dated file'],
    ['the folder cannot be listed', err('git ended with 128'), 'git ended with 128'],
  ])('says so where %s', async (_case, listed, words) => {
    expect(unwrapErr(await goalsFile(listed))).toContain(words);
  });
});
