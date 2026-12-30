import { describe, expect, it } from 'vitest';

import type { SubagentMeasure } from './measure.js';
import { limitsReport } from './report.js';

const HUNG: SubagentMeasure = {
  id: 'a1',
  label: 'Job',
  type: 'builder',
  starter: undefined,
  isRunning: true,
  startedAt: 0,
  minutes: 90,
  turns: 7,
  silentMinutes: 80,
  openCall: undefined,
  lastStarted: 'Bash wait-for-it',
};

describe('limitsReport', () => {
  it('says of an agent in no call how long it is silent and what it last started', () => {
    const report = limitsReport([HUNG]);

    expect(report).toContain(
      'a1 ("Job"), builder, limit of 30 minutes or 25 turns: 90 minutes, 7 turns, silent for 80 minutes',
    );
    expect(report).toContain('what it last started: Bash wait-for-it');
  });

  it('says of an agent in a call how long it is in it', () => {
    const openCall = { text: 'Bash long-run', minutes: 12 };

    expect(limitsReport([{ ...HUNG, openCall }])).toContain(
      'in its present call for 12 minutes: Bash long-run',
    );
  });

  it('asks for a report first, then for a wait with an end, and then for a stop', () => {
    expect(limitsReport([HUNG])).toMatch(
      /SendMessage.*Monitor on `sleep 170`.*3 minutes.*TaskStop/u,
    );
  });

  it('tells a starter that reads it to act for itself', () => {
    const starter = { id: 'b2', label: undefined };

    expect(limitsReport([{ ...HUNG, starter }])).toContain('Where that subagent is you');
    expect(limitsReport([HUNG])).not.toContain('Where that subagent is you');
  });

  it('gives each agent a line of its own', () => {
    const report = limitsReport([HUNG, { ...HUNG, id: 'b2', label: undefined }]);

    expect(report.split('\n').filter((line) => line.startsWith('- '))).toHaveLength(2);
  });
});
