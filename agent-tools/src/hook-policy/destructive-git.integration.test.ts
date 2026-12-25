import { describe, expect, it } from 'vitest';

import { buildPreToolUseDenyResponse, findBlockedPattern } from './blocked-patterns.js';
import { loadBlockedPatterns } from './policy-loader.js';

/**
 * The canonical policy against git commands that destroy work or remote
 * branches, as agents spell them, beside the safe commands that sit close to
 * each. Every row is a string given to the matcher; none is run.
 */

const wrapped = (command: string): readonly string[] => [
  command,
  `cd ../lane; ${command}; git status`,
  `(${command})`,
  `sh -c '${command}'`,
  `/usr/bin/${command}`,
  command.replace(/^git /u, 'git -C ../lane '),
];

describe('canonical policy: destructive git commands', () => {
  it.each([
    {
      concept: 'history-destruction',
      commands: [
        'git push --force-with-lease',
        'git push origin topic --force-with-lease',
        'git push --force-with-lease=topic origin topic',
        'git push origin +topic',
        'git push origin +HEAD:topic',
        'git push origin "+$BRANCH"',
        'git push --mirror origin',
      ],
    },
    {
      concept: 'remote-branch-deletion',
      commands: [
        'git push --delete origin topic',
        'git push origin --delete topic',
        'git push -d origin topic',
        'git push origin -d topic',
        'git push origin :topic',
        'git push origin :refs/heads/topic',
        'git push -q origin :topic',
        'git push fork topic :other',
        'git push origin ":$BRANCH"',
        'git push --prune origin',
        'git push origin --prune',
        'git push --pru origin',
        'git push --prune origin refs/heads/*:refs/heads/*',
        'git push origin "$SRC:refs/heads/topic"',
        'git push origin "$(git rev-parse topic):refs/heads/topic"',
        'export B=:topic; git push origin "$B"',
        'export B="$SRC:topic"; git push origin "$B"',
      ],
    },
    {
      concept: 'gate-bypass',
      commands: [
        'git send-pack ../bare.git topic',
        'git send-pack ../bare.git :refs/heads/topic',
        'git send-pack --stdin ../bare.git',
        'git send-pack --all ../bare.git',
      ],
    },
    {
      concept: 'worktree-destruction',
      commands: [
        'git reset --hard',
        'git reset HEAD~1 --hard',
        'git reset --har',
        'git reset --merge',
        'git reset HEAD~1 --keep',
        'git clean -fd',
        'git clean -f',
        'git clean -xdf',
        'git clean -ffd',
        'git clean -d -f',
        'git clean --force -d',
        'git worktree remove --force ../lane',
        'git worktree remove ../lane --force',
        'git worktree remove -ff ../lane',
      ],
    },
    {
      concept: 'branch-destruction',
      commands: [
        'git branch -D topic',
        'git branch -Df topic',
        'git branch -d -f topic',
        'git branch --delete --force topic',
      ],
    },
  ])('refuses $concept plain, chained, wrapped and by path', async ({ concept, commands }) => {
    const patterns = await loadBlockedPatterns();

    for (const command of commands) {
      for (const spelling of wrapped(command)) {
        expect(findBlockedPattern(spelling, patterns), spelling).toMatchObject({ concept });
      }
    }
  });

  it.each([
    'git push',
    'git push -u origin HEAD',
    'git push origin topic:topic',
    'git push origin HEAD:refs/heads/topic',
    'git push origin :',
    'git push --follow-tags origin topic',
    'git push -o ci.skip origin topic 2>&1',
    'git push origin topic && echo :done +1',
    'git push origin "$BRANCH"',
    'git push origin "HEAD:refs/heads/$BRANCH"',
    'git push origin "${SRC:?}:refs/heads/topic"',
    'git push origin 0123456789abcdef0123456789abcdef01234567:refs/heads/topic',
    'git push --dry-run origin topic',
    'git push -n origin topic',
    'git push origin v1.2.0',
    'git push origin refs/tags/v1.2.0:refs/tags/v1.2.0',
    'git push --tags origin',
    'git push --no-prune origin topic',
    'git fetch --prune origin && git push origin topic',
    'git remote prune origin',
    'HUSKY=0 pnpm agent-tools merge-bot push --branch "$BRANCH"',
    'bash ../scripts/quick-push.sh ../lane topic 0123456789abcdef0123456789abcdef01234567',
    'git help send-pack',
    'git log --grep send-pack',
    "git commit -m 'docs: say what git send-pack does'",
    'git reset --soft HEAD~1',
    'git reset -- src/a.ts',
    'git clean -n',
    'git clean -nd',
    'git branch -d topic',
    'git branch -a',
    'git worktree remove ../lane',
    "git commit -m 'docs: git push :topic deletes the branch'",
    "git commit -m 'fix: git push origin +topic is a forced push'",
    "git commit -m 'docs: never git reset --hard here'",
    "git commit -F- <<'EOT'\ndocs: name git push origin :topic\nEOT",
    "git log --grep 'git clean -fd'",
    'git log -S push -- +notes.md',
    'GH_TOKEN="$token" gh pr comment 1 --body "use git branch -d, not git branch -D topic"',
  ])('allows %s', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toBeNull();
  });

  it.each([
    ['git push origin :topic', 'git push :*', 'merge-bot retire'],
    ['git push origin --delete topic', 'git push --delete', 'merge-bot retire'],
    ['git push --prune origin', 'git push --prune', 'merge-bot retire'],
    ['git push --prune origin', 'git push --prune', 'by name'],
    ['git push origin "$SRC:topic"', 'deletes the remote branch', '"${SRC:?}:refs/heads/topic"'],
    ['git push origin "$SRC:topic"', 'deletes the remote branch', 'HEAD:refs/heads/topic'],
    ['B="$SRC:topic"; git push origin "$B"', 'is empty', '"${SRC:?}:refs/heads/topic"'],
    ['B=:topic; git push origin "$B"', 'begins with a colon', 'merge-bot retire'],
    ['git send-pack ../bare.git topic', 'git send-pack', 'merge-bot push'],
    ['git send-pack ../bare.git :topic', 'git send-pack', 'merge-bot retire'],
    ['git push origin +topic', 'git push +*', 'git merge'],
    ['git push --force-with-lease', 'git push --force-with-lease', 'git merge'],
    ['git push --mirror', 'git push --mirror', 'by name'],
    ['git reset --merge', 'git reset --merge', 'git revert'],
    ['git reset --keep HEAD~1', 'git reset --keep', 'git revert'],
    ['git clean -xf', 'git clean -f', 'git clean -n'],
    ['git branch -D topic', 'git branch -D', 'git branch -d'],
  ])('tells an agent refused %s what was refused and what to do', async (command, named, safe) => {
    const entry = findBlockedPattern(command, await loadBlockedPatterns());
    if (entry === null) {
      throw new Error(`expected the canonical policy to refuse ${command}`);
    }
    const reason = buildPreToolUseDenyResponse(entry).hookSpecificOutput.permissionDecisionReason;

    expect(reason).toContain(named);
    expect(reason).toContain(safe);
  });
});
