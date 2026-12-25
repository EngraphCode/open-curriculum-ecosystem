/** Proves which id each file had, from what git prints. */

import { err, ok, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { GitRunner } from '../coordination/git.js';
import { idsBefore } from './id-before.js';

const COMMIT = 'c0ffee';

/** A git that prints this for each of its verbs. */
const gitOf =
  (printed: Readonly<Record<string, Result<string, Error>>>): GitRunner =>
  ([verb = '']) =>
    printed[verb] ?? ok('');

const found = (path: string, line: number, text: string): string =>
  `${COMMIT}:${path}\0${String(line)}\0${text}\n`;

const THERE = {
  'rev-parse': ok(`${COMMIT}\n`),
  'ls-tree': ok('a.md\nb.md\n'),
  grep: ok(
    found('a.md', 2, 'id: one') + found('a.md', 9, 'id: other') + found('b.md', 2, 'id: two'),
  ),
};

const stopped = (status: number): Error => Object.assign(new Error('git'), { status });

describe('the id that a file had', () => {
  it('is the first in it', () => {
    expect(idsBefore('/plans', 'origin/main', gitOf(THERE))).toStrictEqual(
      ok(
        new Map([
          ['a.md', 'one'],
          ['b.md', 'two'],
        ]),
      ),
    );
  });

  it('is found under the path that the file was moved to', () => {
    const moved = { ...THERE, diff: ok('R095\0a.md\0new/a.md\0') };

    expect(idsBefore('/plans', 'origin/main', gitOf(moved))).toMatchObject({
      value: new Map([
        ['a.md', 'one'],
        ['b.md', 'two'],
        ['new/a.md', 'one'],
      ]),
    });
  });

  it.each([
    ['there was no plan', { ...THERE, 'ls-tree': ok('') }],
    ['no file had an id', { ...THERE, grep: err(stopped(1)) }],
  ])('is none where %s', (_, printed) => {
    expect(idsBefore('/plans', 'origin/main', gitOf(printed))).toStrictEqual(ok(new Map()));
  });

  it.each([
    ['the commit is not known', { 'rev-parse': err(stopped(128)) }],
    ['the files cannot be listed', { ...THERE, 'ls-tree': err(stopped(128)) }],
    ['the search breaks off', { ...THERE, grep: err(stopped(128)) }],
    ['the moves cannot be told', { ...THERE, diff: err(stopped(128)) }],
  ])('cannot be told where %s', (_, printed) => {
    expect(idsBefore('/plans', 'origin/main', gitOf(printed))).toMatchObject({
      ok: false,
      error: { name: 'no-main-branch' },
    });
  });
});
