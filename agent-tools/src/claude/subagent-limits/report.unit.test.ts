import { describe, expect, it } from 'vitest';

import type { SubagentMeasure } from './measure.js';
import { limitsReport } from './report.js';

const HUNG: SubagentMeasure = {
  id: 'a1',
  label: 'Job',
  isRunning: true,
  minutes: 90,
  turns: 7,
  silentMinutes: 80,
  openCall: undefined,
  lastStarted: 'Bash wait-for-it',
};

const LIMITS = { minutes: 30, turns: 25 };

describe('limitsReport', () => {
  it('says of an agent in no call how long it is silent and what it last started', () => {
    const report = limitsReport([HUNG], LIMITS);

    expect(report).toContain('a1 ("Job"): 90 minutes, 7 turns, silent for 80 minutes');
    expect(report).toContain('what it last started: Bash wait-for-it');
  });

  it('says of an agent in a call how long it is in it', () => {
    const openCall = { text: 'Bash long-run', minutes: 12 };

    expect(limitsReport([{ ...HUNG, openCall }], LIMITS)).toContain(
      'in its present call for 12 minutes: Bash long-run',
    );
  });

  it('gives each agent a line of its own', () => {
    const report = limitsReport([HUNG, { ...HUNG, id: 'b2', label: undefined }], LIMITS);

    expect(report.split('\n').filter((line) => line.startsWith('- '))).toHaveLength(2);
  });
});
