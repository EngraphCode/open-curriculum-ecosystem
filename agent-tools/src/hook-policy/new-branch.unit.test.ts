import { describe, expect, it } from 'vitest';

import { newBranchesOf } from './new-branch.js';

const HERE = '/repo';

/** The branches that a line run in `/repo` would make, each once. */
const madeBy = (command: string) => [
  ...new Set(newBranchesOf(command, HERE).map(({ name, folder }) => `${String(folder)} ${name}`)),
];

describe('the branches that a line would make', () => {
  it.each([
    'git worktree add ../lane -b topic origin/main',
    'git worktree add --no-track -b topic .claude/worktrees/lane origin/main',
    'git worktree add -B topic ../lane',
    'git worktree add -btopic ../lane',
    'git worktree add ../topic',
    'git worktree add ../topic/',
    'git worktree add --orphan ../topic',
    'git worktree add --orphan -b topic ../lane',
    'git branch topic',
    'git branch topic origin/main',
    'git branch -f topic HEAD~1',
    'git branch --track topic origin/main',
    'git branch -c topic',
    'git branch -c main topic',
    'git branch -C main topic',
    'git branch --copy main topic',
    'git switch -c topic',
    'git switch -ctopic',
    'git switch --create topic origin/main',
    'git switch --create=topic',
    'git switch --cre topic',
    'git switch -C topic',
    'git switch --force-create topic',
    'git switch --orphan topic',
    'git checkout -b topic',
    'git checkout -qb topic origin/main',
    'git checkout -B topic',
    'git checkout --orphan topic',
    '/usr/bin/git checkout -b topic',
    'GIT_TRACE=1 timeout 60 git checkout -b topic',
    'git --no-pager -c core.pager=cat switch -c topic',
    'git fetch origin && git switch -c topic; git status',
    'if git switch -c topic; then ls; fi',
    '(git switch -c topic)',
    "bash -c 'git switch -c topic'",
    'out="$(git branch topic)"',
    'nice git branch topic',
  ])('reads topic in %s', (command) => {
    expect(madeBy(command)).toStrictEqual(['/repo topic']);
  });

  it.each([
    ['git -C /other branch topic', '/other topic'],
    ['cd /other && git checkout -b topic', '/other topic'],
    ['cd /other && git -C lane worktree add ../topic', '/other/lane topic'],
    ['cd "$PLACE" && git checkout -b topic', 'undefined topic'],
    ['git checkout -b "$NAME"', '/repo $NAME'],
    ['echo topic | xargs git checkout -b', '/repo '],
  ])('reads the folder of %s', (command, made) => {
    expect(madeBy(command)).toStrictEqual([made]);
  });

  it('reads each of several', () => {
    expect(madeBy('git branch one && git -C /other branch two')).toStrictEqual([
      '/repo one',
      '/other two',
    ]);
  });

  it.each([
    'git worktree add ../lane topic',
    'git worktree add --detach ../lane',
    'git worktree add -d ../lane origin/main',
    'git worktree remove ../lane',
    'git worktree list',
    'git worktree prune',
    'git branch',
    'git branch -v',
    'git branch --list topic',
    "git branch -l 'feat/*'",
    'git branch -r',
    'git branch -a',
    'git branch -d topic',
    'git branch -D topic',
    'git branch -m topic newer',
    'git branch -M topic',
    'git branch --show-current',
    'git branch --contains HEAD',
    'git branch --no-merged origin/main',
    'git branch --merged',
    'git branch --points-at HEAD',
    'git branch -u origin/topic',
    'git branch --set-upstream-to=origin/topic topic',
    'git branch --unset-upstream topic',
    'git branch --edit-description topic',
    'git branch --help',
    'git switch topic',
    'git switch -',
    'git switch --detach origin/main',
    'git switch -c topic --help',
    'git checkout topic',
    'git checkout HEAD -- a.txt',
    'git checkout -- -b topic',
    'git push -u origin topic',
    'git push origin --delete topic',
    'git commit -m "git checkout -b topic"',
    'gh pr create --draft --head topic',
    'pnpm agent-tools merge-bot retire --branch topic',
    'echo git checkout -b topic',
  ])('reads none in %s', (command) => {
    expect(madeBy(command)).toStrictEqual([]);
  });
});
