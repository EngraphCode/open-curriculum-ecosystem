import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { firstZodIssue } from './zod-issue.js';

/** The first issue of a schema refusal, with the path that makes the offending key findable. */

const issueAt = (path: readonly (string | number)[], message: string): z.ZodError =>
  new z.ZodError([{ code: 'custom', path: [...path], message, input: undefined }]);

describe('firstZodIssue', () => {
  it('prefixes the first issue with its dotted path', () => {
    expect(firstZodIssue(issueAt(['a', 0, 'b'], 'bad'), 'fallback')).toBe('a.0.b: bad');
  });

  it('gives the bare message for an issue at the root', () => {
    expect(firstZodIssue(issueAt([], 'bad'), 'fallback')).toBe('bad');
  });

  it('gives the fallback when the error carries no issue', () => {
    expect(firstZodIssue(new z.ZodError([]), 'invalid map')).toBe('invalid map');
  });
});
