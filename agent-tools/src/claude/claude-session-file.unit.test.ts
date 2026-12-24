import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { parseSessionFile } from './claude-session-file.js';

const textWith = (promptedAt: unknown): string =>
  JSON.stringify({
    pid: 7,
    procStart: 'Thu Dec 24 09:05:07 2026',
    sessionId: 'a-session',
    status: 'idle',
    statusUpdatedAt: 1000,
    promptedAt,
  });

describe('when a person last wrote to a session', () => {
  it.each([
    ['the time in the file', 900, 900],
    ['absent when nobody has', undefined, undefined],
    ['told apart from that when it is no time', 'noon', 'cannot tell'],
  ])('is %s', (_what, written, read) => {
    expect(unwrap(parseSessionFile(7, textWith(written), 2000)).promptedAt).toBe(read);
  });
});
