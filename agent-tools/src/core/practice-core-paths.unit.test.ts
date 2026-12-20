import { describe, expect, it } from 'vitest';

import { isPracticeCorePath } from './practice-core-paths.js';

describe('isPracticeCorePath', () => {
  it('holds every path under the Core folder', () => {
    expect(isPracticeCorePath('.agent/practice-core/practice.md')).toBe(true);
    expect(isPracticeCorePath('.agent/practice-core/decision-records/PDR-144-x.md')).toBe(true);
  });

  it('holds the roles file, the one Core member kept beside the agent definitions', () => {
    expect(isPracticeCorePath('.agent/sub-agents/roles.md')).toBe(true);
  });

  it('holds nothing else of the sub-agents folder, and no host path', () => {
    expect(isPracticeCorePath('.agent/sub-agents/README.md')).toBe(false);
    expect(isPracticeCorePath('.agent/sub-agents/roles-and-agents.md')).toBe(false);
    expect(isPracticeCorePath('.agent/rules/practice-core-portability.md')).toBe(false);
    expect(isPracticeCorePath('docs/practice-core/x.md')).toBe(false);
  });
});
