import { describe, expect, it } from 'vitest';

import { buildPreToolUseDenyResponse } from './blocked-patterns.js';
import { closedRepositoriesOf } from './closed-repositories.js';
import { evaluateBashCommand } from './evaluate.js';
import { layoutWith, ONE_CLOSED, placeWith } from './test-helpers/closed-repositories-layout.js';

/**
 * The clone's own list of repositories closed for writes, over a literal
 * layout, and what a policy with the kind makes of it. No command is run.
 */

const WITH_TOKEN = 'GH_TOKEN="$token" gh pr close 1 --repo up/stream';
const WITH_NONE = 'gh pr close 1 --repo up/stream';

const POLICY = [
  { pattern: 'gh <write>', match: 'gh-owner-write', concept: 'owner-credential-write' },
  {
    pattern: 'gh <write to a closed repository>',
    match: 'gh-closed-write',
    concept: 'closed-repository-write',
  },
] as const;

/** What that policy decides on a command, in a clone with this list. */
function decide(command: string, list: string) {
  return evaluateBashCommand(command, POLICY, () => true, placeWith(list));
}

describe('closedRepositoriesOf', () => {
  it.each(['/repo', '/lane'])('reads the list at the primary checkout from %s', (root) => {
    expect(closedRepositoriesOf(root, layoutWith(ONE_CLOSED)).names()).toStrictEqual(
      new Set(['up/stream']),
    );
  });

  it.each(['absent', '{}', '{ "repositories": [] }'])(
    'closes none where the list is %s',
    (list) => {
      expect(closedRepositoriesOf('/repo', layoutWith(list)).names()).toStrictEqual(new Set());
    },
  );

  it('closes none in a folder that is no clone', () => {
    expect(closedRepositoriesOf('/elsewhere', layoutWith(ONE_CLOSED)).names()).toStrictEqual(
      new Set(),
    );
  });

  it.each([
    'unreadable',
    '',
    'up/stream',
    '[]',
    '{ "repositories": "up/stream" }',
    '{ "repositories": ["stream"] }',
    '{ "repository": ["up/stream"] }',
  ])('says that it cannot use %j', (list) => {
    expect(closedRepositoriesOf('/repo', layoutWith(list)).names()).toBe('unreadable');
  });

  it('says so where the primary checkout cannot be told', () => {
    expect(closedRepositoriesOf('/odd', layoutWith(ONE_CLOSED)).names()).toBe('unreadable');
  });
});

describe('a policy with the kind: a repository closed for writes', () => {
  it('refuses a write there that carries a token', () => {
    expect(decide(WITH_TOKEN, ONE_CLOSED)).toMatchObject({
      kind: 'deny-bash-pattern',
      entry: { match: 'gh-closed-write' },
    });
  });

  it.each([ONE_CLOSED, 'absent', 'unreadable'])(
    'keeps the refusal of a write with no token first, with the list %s',
    (list) => {
      expect(decide(WITH_NONE, list)).toMatchObject({
        kind: 'deny-bash-pattern',
        entry: { match: 'gh-owner-write' },
      });
    },
  );

  it.each(['absent', '{}'])('refuses nothing and says nothing where the list is %s', (list) => {
    expect(decide(WITH_TOKEN, list)).toStrictEqual({ kind: 'allow' });
  });

  it.each(['unreadable', 'not JSON'])(
    'passes a write where the list is %s, and says in one line that it was not read',
    (list) => {
      const decision = decide(WITH_TOKEN, list);

      expect(decision.kind === 'allow' ? decision.note : undefined).toMatch(
        /^[^\n]*\.github\/closed-repositories\.json[^\n]*$/u,
      );
      expect(decide('gh pr view 1 --repo up/stream', list)).toStrictEqual({ kind: 'allow' });
      expect(decide('git status', list)).toStrictEqual({ kind: 'allow' });
    },
  );

  it('does not call the write a destructive command, whose siblings to avoid', () => {
    const decision = decide(WITH_TOKEN, ONE_CLOSED);
    if (decision.kind !== 'deny-bash-pattern') {
      throw new Error('expected the policy to refuse the write');
    }
    const reason = buildPreToolUseDenyResponse(decision.entry).hookSpecificOutput
      .permissionDecisionReason;

    expect(reason).not.toContain('destructive');
  });
});
