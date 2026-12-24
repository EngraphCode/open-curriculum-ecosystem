import { describe, expect, it } from 'vitest';

import { findBlockedPattern } from './blocked-patterns.js';

const CHANGES_HOOKS_PATH = {
  pattern: 'change <the hooks path>',
  match: 'hooks-path-change',
} as const;

describe('a command that would change where git looks for its hooks', () => {
  it.each([
    'git -c core.hooksPath=/dev/null commit -m x',
    'git -c core.hooksPath= commit -m x',
    'git -c CORE.hookspath=/dev/null push',
    "git -C ../lane --no-pager -c 'core.hooksPath=a b' commit",
    'git 2>&1 -c core.hooksPath=x commit',
    'git --config-env=core.hooksPath=NOWHERE commit',
    'git --config-env core.hooksPath=NOWHERE commit',
  ])('is found in %s, for one command', (command) => {
    expect(findBlockedPattern(command, [CHANGES_HOOKS_PATH])).toBe(CHANGES_HOOKS_PATH);
  });

  it.each([
    'git config core.hooksPath /dev/null',
    "git config core.hooksPath ''",
    'git config core.hooksPath "$(pwd)/hooks"',
    'git config Core.HooksPath x',
    'git config --local core.hooksPath x',
    'git config --global core.hooksPath x',
    'git config --worktree core.hooksPath x',
    'git config --file .git/config core.hooksPath x',
    'git config --type path core.hooksPath x',
    'git config --add core.hooksPath x',
    'git config --replace-all core.hooksPath x',
    'git config set core.hooksPath x',
    'git config set --local core.hooksPath x',
    'git config set --comment why core.hooksPath x',
    'git config --unset core.hooksPath',
    'git config --unset-all core.hooksPath',
    'git config unset core.hooksPath',
    'git config unset --all core.hooksPath',
    'git config --remove-section core',
    'git config rename-section core other',
    'cd x && sudo git -C ../lane config core.hooksPath x; ls',
    "bash -c 'git config core.hooksPath x'",
  ])('is found in %s, for the commands after it', (command) => {
    expect(findBlockedPattern(command, [CHANGES_HOOKS_PATH])).toBe(CHANGES_HOOKS_PATH);
  });

  it.each([
    'GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.hooksPath GIT_CONFIG_VALUE_0=x git commit',
    'export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.hooksPath GIT_CONFIG_VALUE_0=x',
    'env GIT_CONFIG_KEY_12=core.hookspath git commit',
    `GIT_CONFIG_PARAMETERS="'core.hooksPath=x'" git commit`,
    `GIT_CONFIG_PARAMETERS="'user.name'='a' 'core.hookspath'='x'" git commit`,
  ])('is found in %s, by a variable that git reads', (command) => {
    expect(findBlockedPattern(command, [CHANGES_HOOKS_PATH])).toBe(CHANGES_HOOKS_PATH);
  });

  it.each([
    'git config core.hooksPath',
    'git config core.hooksPath > path.txt',
    'git config core.hooksPath 2>/dev/null || echo none',
    'git config --local core.hooksPath',
    'git config --type path core.hooksPath',
    'git config --get core.hooksPath',
    'git config --get core.hooksPath husky',
    'git config --default x --get core.hooksPath',
    'git config --get-all core.hooksPath',
    'git config --show-origin --get-regexp core.hooksPath',
    'git config get core.hooksPath',
    'git config get --default x core.hooksPath',
    'git config --list',
    'git rev-parse --git-path hooks',
  ])('is not found in %s, which reads it', (command) => {
    expect(findBlockedPattern(command, [CHANGES_HOOKS_PATH])).toBeNull();
  });

  it.each([
    'git config core.hooksPathOld x',
    'git config user.name core.hooksPath',
    'git config set user.name core.hooksPath',
    'git config --unset core.pager',
    'git config --remove-section core.other',
    'git -c core.pager=cat log -S core.hooksPath',
    'git grep -n core.hooksPath docs',
    "git commit -m 'docs: say where git config core.hooksPath points'",
    'GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.pager GIT_CONFIG_VALUE_0=cat git log',
    'husky',
    'pnpm install',
  ])('is not found in %s, which leaves it alone', (command) => {
    expect(findBlockedPattern(command, [CHANGES_HOOKS_PATH])).toBeNull();
  });
});
