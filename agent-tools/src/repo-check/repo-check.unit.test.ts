import { describe, expect, it } from 'vitest';

import { withoutForwardingSeparators } from './repo-check.js';

/**
 * The entry's reading of pnpm's forwarding separator: one `--` before the
 * command (`pnpm agent-tools:repo-check -- prettier-tracked`) or after it, when a root
 * script already names the command (`pnpm format-check:root -- --write`), is
 * pnpm's and dropped. Any other `--` is an argument, and the command table
 * refuses it with usage.
 */
describe('withoutForwardingSeparators', () => {
  it('drops one separator before the command', () => {
    expect(withoutForwardingSeparators(['--', 'prettier-tracked', '--write'])).toStrictEqual([
      'prettier-tracked',
      '--write',
    ]);
  });

  it('drops one separator after the command, where a root script forwards its flags', () => {
    expect(withoutForwardingSeparators(['prettier-tracked', '--', '--write'])).toStrictEqual([
      'prettier-tracked',
      '--write',
    ]);
  });

  it('drops one in each place when both are present', () => {
    expect(withoutForwardingSeparators(['--', 'prettier-tracked', '--', '--write'])).toStrictEqual([
      'prettier-tracked',
      '--write',
    ]);
  });

  it('keeps a second leading separator as an argument, for the command table to refuse', () => {
    expect(withoutForwardingSeparators(['--', '--', 'prettier-tracked'])).toStrictEqual([
      '--',
      'prettier-tracked',
    ]);
  });

  it('keeps a separator after a flag as an argument', () => {
    expect(withoutForwardingSeparators(['prettier-tracked', '--write', '--'])).toStrictEqual([
      'prettier-tracked',
      '--write',
      '--',
    ]);
  });

  it('leaves argv without a separator as it is', () => {
    expect(withoutForwardingSeparators(['prettier-tracked', '--write'])).toStrictEqual([
      'prettier-tracked',
      '--write',
    ]);
  });

  it('reads a lone separator, and no argument at all, as no command', () => {
    expect(withoutForwardingSeparators(['--'])).toStrictEqual([]);
    expect(withoutForwardingSeparators([])).toStrictEqual([]);
  });
});
