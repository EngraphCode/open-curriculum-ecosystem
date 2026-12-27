import { describe, expect, it } from 'vitest';

import {
  answerTo,
  PASSED,
  REPO,
  SUBAGENT,
  type HookPayload,
} from '../../src/hook-policy/test-helpers/protected-files-layout.js';
import { loadRawPolicyJson } from '../../src/hook-policy/policy-loader.js';

/** The canonical policy's guard on the page that holds the rule on removing a worktree. */

const GUARDED = [
  '.agent/skills/set-up-worktree-lane/references/leaving-a-worktree.md',
  '.claude/skills/oak-set-up-worktree-lane/references/leaving-a-worktree.md',
  '.agents/skills/oak-set-up-worktree-lane/references/leaving-a-worktree.md',
];

const FREE = [
  '.agent/skills/set-up-worktree-lane/references/entering-a-lane.md',
  '.agent/skills/set-up-worktree-lane/SKILL-CANONICAL.md',
  '.claude/skills/oak-set-up-worktree-lane/references/entering-a-lane.md',
  '.agents/skills/oak-set-up-worktree-lane/references/entering-a-lane.md',
];

const edit = (name: string): HookPayload => ({
  cwd: REPO,
  tool_name: 'Edit',
  tool_input: { file_path: `${REPO}/${name}`, old_string: 'one', new_string: 'two' },
});

async function answerUnderCanonicalPolicy(payload: HookPayload) {
  return answerTo(payload, JSON.stringify(await loadRawPolicyJson()));
}

describe('canonical policy: the guard on the page about leaving a worktree', () => {
  it.each(GUARDED)('refuses a subagent the edit of %s, and says who takes it on', async (name) => {
    const { reasons } = await answerUnderCanonicalPolicy({ ...edit(name), ...SUBAGENT });

    expect(reasons).toHaveLength(1);
    expect(reasons[0]).toContain(`a subagent does not change \`${name}\`. `);
    expect(reasons[0]).toContain('hand it to the Coordinator, who takes it to the Lead');
  });

  it.each(GUARDED)('lets a main session edit %s', async (name) => {
    expect(await answerUnderCanonicalPolicy(edit(name))).toMatchObject(PASSED);
  });

  it.each(FREE)('lets a subagent edit the neighbouring %s', async (name) => {
    expect(await answerUnderCanonicalPolicy({ ...edit(name), ...SUBAGENT })).toMatchObject(PASSED);
  });
});
