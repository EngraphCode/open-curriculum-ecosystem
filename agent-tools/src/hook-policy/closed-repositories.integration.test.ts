import { describe, expect, it } from 'vitest';

import { buildPreToolUseDenyResponse } from './blocked-patterns.js';
import { closedRepositoriesOf } from './closed-repositories.js';
import { evaluateBashCommand } from './evaluate.js';
import { loadBlockedPatterns } from './policy-loader.js';
import { layoutWith, ONE_CLOSED, placeWith } from './test-helpers/closed-repositories-layout.js';

/**
 * The clone's own list of repositories closed for writes, over a literal
 * layout, and what the canonical policy makes of it. No command is run.
 */

const WITH_TOKEN = 'GH_TOKEN="$token" gh pr close 1 --repo up/stream';
const WITH_NONE = 'gh pr close 1 --repo up/stream';

/** What the canonical policy decides on a command, in a clone with this list. */
async function decide(command: string, list: string) {
  return evaluateBashCommand(command, await loadBlockedPatterns(), () => true, placeWith(list));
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

describe('canonical policy: a repository closed for writes', () => {
  it('refuses a write there that carries a token', async () => {
    expect(await decide(WITH_TOKEN, ONE_CLOSED)).toMatchObject({
      kind: 'deny-bash-pattern',
      entry: { match: 'gh-closed-write' },
    });
  });

  it.each([ONE_CLOSED, 'absent', 'unreadable'])(
    'keeps the refusal of a write with no token first, with the list %s',
    async (list) => {
      expect(await decide(WITH_NONE, list)).toMatchObject({
        kind: 'deny-bash-pattern',
        entry: { match: 'gh-owner-write' },
      });
    },
  );

  it.each(['absent', '{}'])(
    'refuses nothing and says nothing where the list is %s',
    async (list) => {
      expect(await decide(WITH_TOKEN, list)).toStrictEqual({ kind: 'allow' });
    },
  );

  it.each(['unreadable', 'not JSON'])(
    'passes a write where the list is %s, and says in one line that it was not read',
    async (list) => {
      const decision = await decide(WITH_TOKEN, list);

      expect(decision.kind === 'allow' ? decision.note : undefined).toMatch(
        /^[^\n]*\.github\/closed-repositories\.json[^\n]*$/u,
      );
      expect(await decide('gh pr view 1 --repo up/stream', list)).toStrictEqual({ kind: 'allow' });
      expect(await decide('git status', list)).toStrictEqual({ kind: 'allow' });
    },
  );

  it('says what to do instead, who lifts it and where', async () => {
    const decision = await decide(WITH_TOKEN, ONE_CLOSED);
    if (decision.kind !== 'deny-bash-pattern') {
      throw new Error('expected the canonical policy to refuse the write');
    }
    const reason = buildPreToolUseDenyResponse(decision.entry).hookSpecificOutput
      .permissionDecisionReason;

    expect(reason).toContain('--repo <owner>/<name>');
    expect(reason).toContain('human engineer');
    expect(reason).toContain('.github/closed-repositories.json');
    expect(reason).not.toContain('destructive');
  });
});
