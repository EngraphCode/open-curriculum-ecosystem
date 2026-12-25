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
  it('tells once for one build and its kinds, and again for another of either', () => {
    const marker = markerIn({});

    expect(tellOnceOver({ ...marker, build: () => 1 })(['a'])).toBe(true);
    expect(tellOnceOver({ ...marker, build: () => 1 })(['a'])).toBe(false);
    expect(tellOnceOver({ ...marker, build: () => 1 })(['a', 'b'])).toBe(true);
    expect(tellOnceOver({ ...marker, build: () => 2 })(['a', 'b'])).toBe(true);
    expect(tellOnceOver({ ...marker, build: () => 2 })(['a', 'b'])).toBe(false);
  });

  it('tells, and does not throw, where the marker can be neither read nor written', () => {
    expect(tellOnceOver({ build: refuse, read: refuse, write: refuse })(['a'])).toBe(true);
  });
});
