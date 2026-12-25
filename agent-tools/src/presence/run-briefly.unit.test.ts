import { describe, expect, it } from 'vitest';

import { failureOf } from './run-briefly.js';

describe('failureOf', () => {
  it('is nothing when the program ended well', () => {
    expect(failureOf({ status: 0, signal: null })).toBeUndefined();
  });

  it('gives an error by its code alone, without the path in its message', () => {
    const error = Object.assign(new Error('spawnSync /srv/a-person/tool ENOENT'), {
      code: 'ENOENT',
    });
    expect(failureOf({ status: null, signal: null, error })).toBe('ENOENT');
  });

  it('gives the exit code or the signal that ended the program', () => {
    expect(failureOf({ status: 3, signal: null })).toBe('ended with 3');
    expect(failureOf({ status: null, signal: 'SIGTERM' })).toBe('ended with SIGTERM');
  });
});
