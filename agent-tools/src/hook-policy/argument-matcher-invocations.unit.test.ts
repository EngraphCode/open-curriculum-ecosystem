import { describe, expect, it } from 'vitest';

import { matchesArgvPattern } from './argument-matcher.js';

describe('matchesArgvPattern — git restore', () => {
  it('matches the subcommand whole, with or without options and operands', () => {
    expect(matchesArgvPattern('git restore', 'ls | xargs git restore')).toBe(true);
    expect(matchesArgvPattern('git restore', 'git -C ../lane restore --staged a.txt')).toBe(true);
  });

  it('reads the word elsewhere as not the subcommand', () => {
    expect(matchesArgvPattern('git restore', 'git log -- restore')).toBe(false);
    expect(matchesArgvPattern('git restore', 'git add a && pnpm restore a')).toBe(false);
  });
});

describe('matchesArgvPattern — git rebase', () => {
  it.each([
    'git rebase -i main',
    'git rebase --int main',
    'git rebase -qi main',
    "git rebase -x 'pnpm test' -i main",
  ])('matches the interactive mode: %s', (command) => {
    expect(matchesArgvPattern('git rebase -i', command)).toBe(true);
  });

  it.each([
    'git rebase -Xignore-space-change main',
    'git rebase -Skeyid main',
    'git rebase --ignore-date main',
    'git rebase main && grep -i x a.md',
  ])('reads no interactive mode in %s', (command) => {
    expect(matchesArgvPattern('git rebase -i', command)).toBe(false);
  });
});

describe('matchesArgvPattern — git commit and git am with no hooks', () => {
  it.each([
    'git commit -n',
    'git commit -nm x',
    'git commit -anm x',
    'git commit -m x a.txt -n',
    'git commit --verify -n',
    'git commit -Skeyid -n',
    'git commit -uno -n',
    'git -C ../lane commit --no-veri -F message.txt',
  ])('reads the hooks as skipped in %s', (command) => {
    expect(matchesArgvPattern('git commit --no-verify', command)).toBe(true);
  });

  it.each([
    'git commit -m n',
    'git commit -m -n',
    'git commit -mn',
    'git commit -am notes',
    'git commit -F n',
    'git commit -Fnotes.txt',
    'git commit -C n',
    'git commit -t n -m x',
    'git commit -uno -m x',
    'git commit -unormal -m x',
    'git commit -Snkey -m x',
    'git commit --author n -m x',
    'git commit --trailer -n -m x',
    'git commit --dry-run',
    'git commit --no-edit --amend',
    'git commit --no-verbose -m x',
    'git commit -n --verify -m x',
    'git commit -m x -- -n',
  ])('reads the hooks as run in %s', (command) => {
    expect(matchesArgvPattern('git commit --no-verify', command)).toBe(false);
  });

  it('reads the short form of git am', () => {
    expect(matchesArgvPattern('git am --no-verify', 'git am -3n x.patch')).toBe(true);
    expect(matchesArgvPattern('git am --no-verify', 'git am -p n x.patch')).toBe(false);
    expect(matchesArgvPattern('git am --no-verify', 'git am --directory -n x.patch')).toBe(false);
  });
});

describe('matchesArgvPattern — git rm', () => {
  it('matches a removal that is both forced and recursive', () => {
    expect(matchesArgvPattern('git rm -rf', 'git rm -rf src')).toBe(true);
    expect(matchesArgvPattern('git rm -rf', 'git rm -qr --force src')).toBe(true);
    expect(matchesArgvPattern('git rm -rf', 'git rm -r --cached src')).toBe(false);
    expect(matchesArgvPattern('git rm -rf', 'git rm -f a.txt')).toBe(false);
  });

  it.each(['sudo -u git rm -Rf src', 'sudo -u git rm --recursive --force src'])(
    'matches the spellings of rm itself after a user named git: %s',
    (command) => {
      expect(matchesArgvPattern('git rm -rf', command)).toBe(true);
    },
  );

  it('leaves a removal by a user named git that is recursive alone', () => {
    expect(matchesArgvPattern('git rm -rf', 'sudo -u git rm -R src')).toBe(false);
    expect(matchesArgvPattern('rm -rf', 'sudo -u git rm -R src')).toBe(false);
  });
});

describe('matchesArgvPattern — git run by a user named git', () => {
  it('reads the command that the user runs', () => {
    expect(matchesArgvPattern('git restore', 'sudo -u git git restore a.txt')).toBe(true);
    expect(matchesArgvPattern('git restore', 'sudo -u git git log -- restore')).toBe(false);
  });
});

describe('matchesArgvPattern — a command that find runs', () => {
  it.each([
    String.raw`find . -name a -exec rm -rf {} \; -print`,
    'find . -name a -exec rm -rf {} + -print',
  ])('reads the options of the command find runs, and none of find itself: %s', (command) => {
    expect(matchesArgvPattern('rm -rf', command)).toBe(true);
  });

  it('reads an option of find after the command as not an option of that command', () => {
    expect(matchesArgvPattern('rm -rf', String.raw`find a -exec rm -r {} \; -fprint x`)).toBe(
      false,
    );
  });
});

describe('matchesArgvPattern — a separator that is a word', () => {
  it.each([
    ['git reset --hard', "git reset ';' --hard"],
    ['git clean -fd', String.raw`git clean \; -fd`],
    ['git push --force', `git push origin ";" --force`],
    ['git branch -D', "git branch ';' -D x"],
    ['git worktree remove --force', "git worktree remove '{}' + --force x"],
    ['rm -rf', "xargs rm -r ';' -f x"],
  ])('reads the options after it where find does not run the command: %s', (pattern, command) => {
    expect(matchesArgvPattern(pattern, command)).toBe(true);
  });

  it('ends the command at a separator that is not quoted', () => {
    expect(matchesArgvPattern('git reset --hard', 'git reset ; ls --hard')).toBe(false);
    expect(matchesArgvPattern('git branch -D', "git branch ';' x")).toBe(false);
  });
});

describe('matchesArgvPattern — a command after a zsh glob flag', () => {
  it('reads the command, and still drops a comment', () => {
    expect(matchesArgvPattern('git reset --hard', 'ls (#i)a*; git reset --hard')).toBe(true);
    expect(matchesArgvPattern('git reset --hard', 'ls (#i)a*; git reset --soft')).toBe(false);
    expect(matchesArgvPattern('git reset --hard', 'ls a* # git reset --hard')).toBe(false);
  });

  it.each([
    "(#a) don't\ngit reset --hard)",
    "ls; do (#a) don't\ngit reset --hard)",
    "f() (#a) don't\ngit reset --hard)",
    "cat <(#a) don't\ngit reset --hard)",
  ])(
    'reads a hash that opens a sub-shell as a comment, and the command on the next line: %s',
    (command) => {
      expect(matchesArgvPattern('git reset --hard', command)).toBe(true);
      expect(matchesArgvPattern('git reset --soft', command)).toBe(false);
    },
  );
});

describe('matchesArgvPattern — a redirection', () => {
  it('reads no redirection or its target as an operand', () => {
    expect(matchesArgvPattern('git checkout /*', 'git checkout main 2> /dev/null')).toBe(false);
    expect(matchesArgvPattern('git checkout ./*', 'git checkout > /dev/null ./a.txt')).toBe(true);
  });

  const spellings = [
    '> x',
    '>x',
    '>> x',
    '>>x',
    '< x',
    '<x',
    '>| x',
    '>|x',
    '&> x',
    '&>x',
    '&>> x',
    '&>>x',
    '<> x',
    '<>x',
    '2> x',
    '2>x',
    '2>&1',
    '2>& 1',
    '2>&-',
    '{fd}> x',
    '{fd}>x',
    '>! x',
    '>!x',
    '>& x',
    '>&x',
    '<<<x',
    '> "a b"',
    '2>&1 > x',
  ];

  it.each(spellings)('is not an operand, wherever it stands: %s', (redirection) => {
    const hardReset = 'git reset --hard';
    expect(matchesArgvPattern(hardReset, `${redirection} git reset --hard`)).toBe(true);
    expect(matchesArgvPattern(hardReset, `git ${redirection} reset --hard`)).toBe(true);
    expect(matchesArgvPattern(hardReset, `git -C ${redirection} a reset --hard`)).toBe(true);
    expect(matchesArgvPattern(hardReset, `git reset ${redirection} --hard`)).toBe(true);
    expect(matchesArgvPattern(hardReset, `git reset --hard ${redirection}`)).toBe(true);
    expect(matchesArgvPattern(hardReset, `git ${redirection} reset --soft`)).toBe(false);
    expect(matchesArgvPattern('git checkout * *', `git checkout main ${redirection}`)).toBe(false);
  });

  it('stands between the words of a subcommand of two words', () => {
    expect(
      matchesArgvPattern('git worktree remove --force', 'git worktree 2>&1 remove --force x'),
    ).toBe(true);
  });

  it.each(['git <<E reset --hard\nx\nE', 'git 0<<E reset --hard\nx\nE'])(
    'may be a here-document, whose operator is not an operand: %s',
    (command) => {
      expect(matchesArgvPattern('git reset --hard', command)).toBe(true);
    },
  );

  it.each([
    ['git push --force', 'git push origin > --force'],
    ['git reset --hard', 'git > reset --hard'],
    ['git reset --hard', 'git status > git reset --hard'],
    ['git restore', 'git log > restore'],
    ['git restore', "git '>' restore a.txt"],
    ['git restore', 'git {fd} > x restore a.txt'],
  ])('has a target that is not a word of the command: %s in %s', (pattern, command) => {
    expect(matchesArgvPattern(pattern, command)).toBe(false);
  });

  it('reads the operand after a zsh number range, whose last character is no redirection', () => {
    expect(matchesArgvPattern('git checkout * *', 'git checkout main <-> a.txt')).toBe(true);
  });
});
