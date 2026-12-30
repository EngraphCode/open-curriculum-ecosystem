import { describe, expect, it } from 'vitest';

import type { AgentStart } from './index-of-files.js';
import { cutLog, startLine, startsSince } from './starts.js';

const start = (at: string): AgentStart => ({
  at,
  type: 'implementer',
  description: 'Bake',
  named: null,
  allowed: false,
});

const EARLY = start('2000-01-01T09:00:00.000Z');
const LATE = start('2000-01-01T10:00:00.000Z');

describe('the log of starts', () => {
  it('gives the starts from a time on, and passes over a line that cannot be read', () => {
    const log = `${startLine(EARLY)}no json\n{"at":"soon"}\n${startLine(LATE)}`;
    expect(startsSince(log, new Date('2000-01-01T09:30:00Z'))).toEqual([LATE]);
    expect(startsSince(log, new Date('2000-01-01T09:00:00Z'))).toEqual([EARLY, LATE]);
  });

  it('gives nothing where there is no log', () => {
    expect(startsSince(undefined, new Date(0))).toEqual([]);
  });

  it('is cut to its newest 500 once it has grown well past them', () => {
    const long = `${startLine(EARLY).repeat(600)}${startLine(LATE)}`;
    const cut = cutLog(long) ?? '';
    expect(startsSince(cut, new Date(0))).toHaveLength(500);
    expect(cut.endsWith(startLine(LATE))).toBe(true);
    expect(cutLog(startLine(EARLY).repeat(600))).toBeUndefined();
  });
});
