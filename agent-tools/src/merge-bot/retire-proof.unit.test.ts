import { describe, expect, it } from 'vitest';

import { baseMismatch } from './retire-proof.js';

/** What the default branch, as the bot's repository reads it, means against the one the proofs were made on. */

const BASE = { name: 'main', sha: '0'.repeat(39) + '1' };

describe('baseMismatch', () => {
  it('finds none when the identity repository reads the proven default name and tip', () => {
    expect(baseMismatch(BASE, BASE)).toBeUndefined();
  });

  it.each([
    { read: { name: 'trunk', sha: BASE.sha }, seen: `trunk@${BASE.sha}` },
    { read: { name: 'main', sha: 'e'.repeat(40) }, seen: `main@${'e'.repeat(40)}` },
    { read: undefined, seen: 'no default branch' },
    { read: { name: 'tr\u202Eunk', sha: BASE.sha }, seen: `trunk@${BASE.sha}` },
  ])(
    'names what the identity repository read, $seen, against the proven default',
    ({ read, seen }) => {
      const mismatch = baseMismatch(BASE, read);

      expect(mismatch).toContain(seen);
      expect(mismatch).toContain(`main@${BASE.sha}`);
    },
  );
});
