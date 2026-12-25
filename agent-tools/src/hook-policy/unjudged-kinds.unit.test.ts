import { describe, expect, it } from 'vitest';

import { tellOnceOver, unjudgedKindsIn, unjudgedKindsNote } from './unjudged-kinds.js';

const policyOf = (...blocked: readonly unknown[]): unknown => ({
  hooks: { preToolUse: { blocked_patterns: blocked } },
});

describe('unjudgedKindsIn', () => {
  it('names each kind that this build does not know, once and in order', () => {
    const policy = policyOf(
      { pattern: '<b>', match: 'newer-b' },
      { pattern: '<a>', match: 'newer-a' },
      { pattern: '<b2>', match: 'newer-b' },
      { pattern: 'git reset --hard', match: 'argv' },
      { pattern: 'git stash drop' },
      'git push --force',
    );

    expect(unjudgedKindsIn(policy)).toStrictEqual(['newer-a', 'newer-b']);
  });

  it.each([null, {}, { hooks: [] }, policyOf(null, 3, { match: 3 }), policyOf()])(
    'names none in %j',
    (policy) => {
      expect(unjudgedKindsIn(policy)).toStrictEqual([]);
    },
  );
});

describe('unjudgedKindsNote', () => {
  it('names the kinds, the checkout and the command, in one line', () => {
    const note = unjudgedKindsNote(['newer-a', 'newer-b'], '/a "lane"');

    for (const part of ['newer-a, newer-b', String.raw`"/a \"lane\""`, 'pnpm agent-tools:build']) {
      expect(note).toContain(part);
    }
    expect(note).not.toContain('\n');
  });
});

const refuse = () => {
  throw new Error('refused');
};

/** A marker held in memory. */
function markerIn(kept: { text?: string }) {
  return {
    read: () => kept.text,
    write: (text: string) => {
      kept.text = text;
    },
  };
}

describe('tellOnceOver', () => {
  it('tells each session once', () => {
    const tellOnce = tellOnceOver({ ...markerIn({}), build: () => 1 });

    expect(['one', 'two', 'one', 'two'].map((id) => tellOnce(['a'], id))).toStrictEqual([
      true,
      true,
      false,
      false,
    ]);
  });

  it.each([
    ['another build', 2, ['a']],
    ['other kinds', 1, ['a', 'b']],
  ])('starts afresh for %s, and keeps only the sessions told since', (_, build, kinds) => {
    const kept: { text?: string } = {};
    tellOnceOver({ ...markerIn(kept), build: () => 1 })(['a'], 'one');
    const tellOnce = tellOnceOver({ ...markerIn(kept), build: () => build });

    expect(tellOnce(kinds, 'two')).toBe(true);
    expect(kept.text).not.toContain('one');
    expect(tellOnce(kinds, 'one')).toBe(true);
    expect(tellOnce(kinds, 'one')).toBe(false);
  });

  it('tells a request that names no session each time', () => {
    const tellOnce = tellOnceOver({ ...markerIn({}), build: () => 1 });

    expect(tellOnce(['a'], undefined)).toBe(true);
    expect(tellOnce(['a'], undefined)).toBe(true);
  });

  it.each(['', '{', '[]', '{"build":1,"kinds":["a"],"told":"one"}'])(
    'tells, and mends the marker, where it holds %j',
    (text) => {
      const tellOnce = tellOnceOver({ ...markerIn({ text }), build: () => 1 });

      expect(tellOnce(['a'], 'one')).toBe(true);
      expect(tellOnce(['a'], 'one')).toBe(false);
    },
  );

  it('tells, and does not throw, where the marker can be neither read nor written', () => {
    expect(tellOnceOver({ build: refuse, read: refuse, write: refuse })(['a'], 'one')).toBe(true);
  });
});
