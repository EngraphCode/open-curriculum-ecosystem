import { err, ok, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { claudePolicyRoutes } from './claude-adapter.js';
import { renderClaudeDecision } from './claude-renderer.js';
import type { CloneBranches, Unpushed } from './clone-branches.js';
import { dispatchPreToolUse } from './dispatcher.js';
import { loadPolicySnapshot } from './policy-snapshot.js';

/**
 * The guard's answer to a line that would make a branch, over clones given as literals: the policy
 * below, and a clone `/repo` whose own branches and count each test sets.
 */

const POLICY = JSON.stringify({
  hooks: {
    preToolUse: {
      blocked_patterns: [{ pattern: 'git push --force', match: 'invocation' }],
      unpushed_branches: { message: 'Push each one.', citation: 'a-page.md' },
    },
  },
});

const TWO: Unpushed = { names: ['feat/one', 'feat/two'], leftOut: 0 };

interface Given {
  readonly unpushed?: Result<Unpushed, string>;
  readonly names?: Result<readonly string[], string>;
  readonly limit?: number;
  readonly policy?: string;
  readonly clones?: Partial<CloneBranches>;
}

function collector() {
  const texts: string[] = [];
  return {
    texts,
    write(text: string): void {
      texts.push(text);
    },
  };
}

async function* stdinOf(payload: unknown): AsyncGenerator<Buffer> {
  yield Buffer.from(JSON.stringify(payload));
}

/** What the guard writes for a command in `/repo`, and the folders whose unpushed branches it counted. */
async function answer(command: string, given: Given = {}) {
  const counted: string[] = [];
  const stdout = collector();
  const { exitCode } = await dispatchPreToolUse(claudePolicyRoutes, renderClaudeDecision, {
    stdin: stdinOf({ cwd: '/repo', session_id: 'one', tool_input: { command } }),
    stdout,
    stderr: collector(),
    primaryCheckout: { holds: () => false, defaultBranch: () => 'main' },
    closedRepositories: { names: () => new Set(), hasRemote: () => false },
    checkoutHooks: { checkoutLacking: () => undefined },
    tellOnce: () => true,
    loadSnapshot: (url) => loadPolicySnapshot(url, () => Promise.resolve(given.policy ?? POLICY)),
    cloneBranches: {
      limit: () => given.limit ?? 1,
      names: () => Promise.resolve(given.names ?? ok(['main', 'feat/one', 'feat/two'])),
      unpushed: (folder) => {
        counted.push(folder);
        return Promise.resolve(given.unpushed ?? ok(TWO));
      },
      ...given.clones,
    },
  });
  return { exitCode, text: stdout.texts.join(''), counted };
}

const DENIED = '"permissionDecision":"deny"';

describe('a new branch while others are unpushed', () => {
  it.each([
    'git worktree add ../lane -b topic origin/main',
    'git worktree add ../topic',
    'git branch topic',
    'git switch -c topic',
    'git checkout -b topic',
    'git checkout -B topic',
    'git -C /repo switch --create topic',
    'git fetch origin && git checkout -b topic && ls',
  ])('refuses %s over the limit', async (command) => {
    const { exitCode, text, counted } = await answer(command);
    expect(exitCode).toBe(0);
    expect(text).toContain(DENIED);
    expect(text).toContain('feat/one');
    expect(text).toContain('feat/two');
    expect(text).toContain('Push each one.');
    expect(text).toContain('a-page.md');
    expect(counted).toHaveLength(1);
  });

  it('passes at the limit', async () => {
    expect((await answer('git branch topic', { limit: 2 })).text).toBe('');
  });

  it('counts the clone that the command runs in', async () => {
    const { counted } = await answer('cd /other && git branch topic');
    expect(counted).toStrictEqual(['/other']);
  });

  it('counts one folder once for a line that makes several', async () => {
    const { counted } = await answer('git branch a && git branch b', { limit: 2 });
    expect(counted).toStrictEqual(['/repo']);
  });

  it('refuses where only the second clone of a line is over', async () => {
    const { text } = await answer('git -C /calm branch a; git branch b', {
      clones: {
        unpushed: (folder) =>
          Promise.resolve(ok(folder === '/calm' ? { names: [], leftOut: 0 } : TWO)),
      },
    });
    expect(text).toContain(DENIED);
  });

  it('says to fetch where heads were left out, and only there', async () => {
    const lacking = await answer('git branch topic', { unpushed: ok({ ...TWO, leftOut: 3 }) });
    expect(lacking.text).toContain('git fetch origin');
    expect((await answer('git branch topic')).text).not.toContain('git fetch origin');
  });

  it('shows no control character of a name, and counts the names that it leaves out', async () => {
    const names = [
      'feat/\u202Eodd',
      ...Array.from({ length: 30 }, (_, at) => `feat/${String(at)}`),
    ];
    const { text } = await answer('git branch topic', { unpushed: ok({ names, leftOut: 0 }) });
    expect(text).toContain('feat/odd');
    expect(text).not.toContain('\u202E');
    expect(text).toContain('31 unpushed branches');
    expect(text).toContain('and 11 more');
  });
});

describe('what is never in the way', () => {
  it.each([
    'git push -u origin feat/one',
    'git commit -m "feat: topic"',
    'gh pr list',
    'git branch -d feat/one',
    'git branch --list',
    'git worktree remove ../lane',
    'git worktree list',
    'git worktree add ../lane feat/one',
    'git worktree add ../lane --detach',
    'git switch feat/one',
    'git checkout -B feat/one',
    'git switch -C feat/one origin/main',
    'git branch -f feat/one HEAD~1',
  ])('passes %s with no count made', async (command) => {
    expect(await answer(command)).toStrictEqual({ exitCode: 0, text: '', counted: [] });
  });

  it('keeps the refusal of a command that another rule refuses, with no count made', async () => {
    const { text, counted } = await answer('git push --force && git branch topic');
    expect(text).toContain('git push --force');
    expect(text).not.toContain('feat/one');
    expect(counted).toStrictEqual([]);
  });

  it('makes no count under a policy that does not ask for it', async () => {
    const policy = JSON.stringify({ hooks: { preToolUse: { blocked_patterns: [] } } });
    expect(await answer('git branch topic', { policy })).toMatchObject({ text: '', counted: [] });
  });
});

describe('a count that cannot be made', () => {
  it.each<readonly [string, string, Given, string]>([
    [
      'the count fails',
      'git branch topic',
      { unpushed: err('git ran out of time') },
      'out of time',
    ],
    ['the clone cannot be read', 'git branch topic', { names: err('git ended with 128') }, '128'],
    ['the folder is not known', 'cd "$PLACE" && git branch topic', {}, 'folder'],
    [
      'something throws',
      'git branch topic',
      { clones: { unpushed: () => Promise.reject(new Error('it broke')) } },
      'it broke',
    ],
    [
      "the policy's part is malformed",
      'git branch topic',
      {
        policy: JSON.stringify({
          hooks: { preToolUse: { blocked_patterns: [], unpushed_branches: { message: 7 } } },
        }),
      },
      'malformed',
    ],
  ])('passes with a note where %s', async (_case, command, given, reason) => {
    const { exitCode, text } = await answer(command, given);
    expect(exitCode).toBe(0);
    expect(text).not.toContain(DENIED);
    expect(text).toContain('could not be counted');
    expect(text).toContain(reason);
  });

  it('keeps the other note of a pass beside its own', async () => {
    const policy = JSON.stringify({
      hooks: {
        preToolUse: {
          blocked_patterns: [{ pattern: '<newer>', match: 'newer-kind' }],
          unpushed_branches: { message: 'Push each one.', citation: 'a-page.md' },
        },
      },
    });
    const { text } = await answer('git branch topic', { policy, unpushed: err('it broke') });
    expect(text).toContain('could not be counted');
    expect(text).toContain('newer-kind');
  });
});
