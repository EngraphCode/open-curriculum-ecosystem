import { describe, expect, it } from 'vitest';

import { compareMarks } from './worktree-marks.js';

const BEFORE = { '/w/a': '1', '/w/b': '2' };

describe('compareMarks', () => {
  it.each([
    ['nothing changed', { '/w/b': '2', '/w/a': '1' }, false],
    ['one has another mark', { '/w/a': '1', '/w/b': '3' }, true],
    ['one was added', { ...BEFORE, '/w/c': '1' }, true],
    ['one is gone', { '/w/a': '1' }, false],
    ['one is gone and another has another mark', { '/w/a': '3' }, true],
    ['one took the place of another', { '/w/a': '1', '/w/c': '2' }, true],
  ])('tells whether anything moved where %s', (_case, now, moved) => {
    expect(compareMarks(new Map(Object.entries(now)), BEFORE, true).moved).toBe(moved);
  });

  it('forgets a worktree that is gone', () => {
    expect(compareMarks(new Map([['/w/a', '1']]), BEFORE, true).marks).toStrictEqual({
      '/w/a': '1',
    });
  });

  it('keeps the earlier marks, and has moved, where not every repository was listed', () => {
    const compared = compareMarks(new Map([['/w/a', '3']]), BEFORE, false);
    expect(compared.marks).toStrictEqual({ '/w/a': '3', '/w/b': '2' });
    expect(compared.moved).toBe(true);
  });
});
