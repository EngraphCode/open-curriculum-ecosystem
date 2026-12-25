import { describe, expect, it } from 'vitest';

import { evaluateBashCommand } from './evaluate.js';
import { placeIn, type Told } from './test-helpers/checkout-hooks-layout.js';

/**
 * A policy with the kind alone, against git commands in a checkout whose hooks
 * are not installed. Every row is a string given to the matcher; none is run.
 */

const POLICY = [
  { pattern: '<label>', match: 'hooks-cannot-run', concept: 'x', reappraisal: 'First, <install>.' },
] as const;

const decide = (command: string, told: Told = {}, folder?: string) => {
  const place = placeIn(told);
  return evaluateBashCommand(command, POLICY, () => true, {
    ...place,
    folder: folder ?? place.folder,
  });
};

const REFUSED = { kind: 'deny-bash-pattern', entry: { match: 'hooks-cannot-run' } };
const PASSED = { kind: 'allow' };

/** The words that the guard gives with its decision. */
function saidOf(command: string, told: Told): string | undefined {
  const decision = decide(command, told);
  if (decision.kind === 'deny-bash-pattern') {
    return decision.entry.reappraisal;
  }
  return decision.kind === 'allow' ? decision.note : undefined;
}

describe('a git command that runs hooks', () => {
  it.each([
    'git commit -m x',
    'git commit -m --dry-run',
    'git commit -m "HUSKY=0"',
    'git merge topic',
    'git merge --continue',
    'git merge --ff-only --no-ff topic',
    'git merge --ff-only --ff topic',
    'git merge --no-commit --commit topic',
    'git merge -m --squash topic',
    'git cherry-pick abc',
    'git revert HEAD',
    'git push origin topic',
    'git push --dry-run',
    'git push -o --help origin topic',
    'pnpm prepare && git commit -m x',
    "bash -c 'git commit -m x'",
    'lockf a.lock env cd /elsewhere; git commit -m x',
  ])('refuses %s where they are not installed, and not where they are', (command) => {
    expect(decide(command)).toMatchObject(REFUSED);
    expect(decide(command, { installed: ['pre-commit'] })).toStrictEqual(PASSED);
  });

  it.each([
    'git status',
    'git commit --help',
    'git push -h',
    'git commit --dry-run',
    'git merge --abort',
    'git merge --quit',
    'git merge --no-commit --no-ff topic',
    'git merge --ff-only topic',
    'git merge --squash topic',
    'git cherry-pick -n abc',
    'git revert --no-commit HEAD',
    'echo "git commit -m x"',
  ])('does not judge %s, which makes no commit', (command) => {
    expect(decide(command)).toStrictEqual(PASSED);
  });

  it.each(['HUSKY=0 git commit -m x', "HUSKY=0 bash -c 'git push'"])(
    'follows the documented switch in %s',
    (command) => {
      expect(decide(command)).toStrictEqual(PASSED);
    },
  );

  it('follows the documented switch in the session, at the value 0 alone', () => {
    expect(decide('git push', { husky: '0' })).toStrictEqual(PASSED);
    expect(decide('git push', { husky: '1' })).toMatchObject(REFUSED);
  });
});

describe('the checkout that the command acts in', () => {
  it.each(['cd /lane && git push', 'git -C /lane push', 'git -C lane push'])(
    'refuses %s from another folder',
    (command) => {
      expect(decide(command, {}, '/')).toMatchObject(REFUSED);
    },
  );

  it('refuses where one of the hooks it keeps is not installed', () => {
    const kept = ['pre-commit', 'pre-push'];

    expect(decide('git push', { kept, installed: ['pre-commit'] })).toMatchObject(REFUSED);
    expect(decide('git push', { kept, installed: kept })).toStrictEqual(PASSED);
  });

  it('refuses nothing in a checkout that keeps no hooks', () => {
    expect(decide('git push', { kept: [] })).toStrictEqual(PASSED);
  });

  it.each([
    'git -C /elsewhere commit -m x',
    'git --git-dir=/other/.git commit -m x',
    'git --work-tree /other commit -m x',
    'GIT_DIR=/other/.git git commit -m x',
  ])('leaves the decision to git where the line names another place: %s', (command) => {
    expect(decide(command)).toStrictEqual(PASSED);
  });
});

describe('a commit of what the install is made from', () => {
  it.each([
    'package.json\0',
    'docs/a.md\0apps/é/package.json\0',
    'a\nb/package.json\0',
    'pnpm-lock.yaml\0',
    'pnpm-workspace.yaml\0',
    '.husky/pre-commit\0',
    'moved.json\0package.json\0',
  ])('passes with a note where git names %j as staged, and a push does not', (staged) => {
    expect(saidOf('git commit -m x', { staged })).toContain('pnpm --dir "/lane" prepare');
    expect(decide('git commit -m x', { staged })).toMatchObject(PASSED);
    expect(decide('git push', { staged })).toMatchObject(REFUSED);
    expect(decide('git commit -m x && git push', { staged })).toMatchObject(REFUSED);
    expect(decide('git push; git commit -m x', { staged })).toMatchObject(REFUSED);
  });

  it.each(['', 'docs/package.json.md\0', 'docs/pnpm-lock.yaml\0', 'docs/.husky/a\0'])(
    'refuses where git names %j',
    (staged) => {
      expect(decide('git commit -m x', { staged })).toMatchObject(REFUSED);
    },
  );

  it('leaves the decision to git where it does not say what is staged', () => {
    expect(decide('git commit -m x', { staged: null })).toStrictEqual(PASSED);
  });
});

describe('the way to install the hooks', () => {
  const MEND = { staged: 'package.json\0' };

  it.each([
    ['refusal', 'git push', {}],
    ['note', 'git commit -m x', MEND],
  ])('gives the path of the checkout in the %s', (_, command, told) => {
    expect(saidOf(command, { ...told, checkout: '/a lane' })).toContain(
      'pnpm --dir "/a lane" prepare',
    );
  });

  describe.each([
    '/a"b',
    '/a$b',
    '/a`b',
    '/a!b',
    String.raw`/a\b`,
    '/a\nb',
    '/a\u001Bb',
    '/a\u202Eb',
    '/a\u2028b',
  ])('for the path %j', (checkout) => {
    it.each([
      ['refusal', 'git push', {}],
      ['note', 'git commit -m x', MEND],
    ])('leaves it out of the %s', (_, command, told) => {
      const said = saidOf(command, { ...told, checkout });

      expect(said).toContain('`pnpm prepare` at the top of that checkout');
      expect(said).not.toContain(checkout);
    });
  });
});
