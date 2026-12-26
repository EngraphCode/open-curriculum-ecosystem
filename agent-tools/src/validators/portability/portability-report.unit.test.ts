import { describe, expect, it } from 'vitest';

import { ruleProjectionStats } from './portability-report.js';

describe('ruleProjectionStats', () => {
  it('says that nothing was rendered for a repository that keeps no rules', () => {
    expect(ruleProjectionStats({ issues: [], canonicalRuleCount: 0 })).toBe(
      'no rules kept, none rendered',
    );
  });

  it('counts the rules whose projections were recomputed', () => {
    expect(ruleProjectionStats({ issues: [], canonicalRuleCount: 3 })).toBe(
      '3 canonical rules with their index and two adapter projections recomputed',
    );
  });

  it('says that the leg refused, with no rules too, whenever it found an issue', () => {
    expect(ruleProjectionStats({ issues: ['a leftover'], canonicalRuleCount: 0 })).toBe(
      '0 canonical rules (projection leg refused)',
    );
  });
});
